import "server-only";
import { sql } from "drizzle-orm";
import { quickDraftSchema, type QuickCandidate, type QuickReadResult } from "@/contracts/quick-capture";
import { isIsoDate, weekday, type IsoDate } from "@/domain/dates";
import { MATCH, clearPick, lineWords, nameScore, nameTokens } from "@/domain/name-match";
import { parseQuickCapture, type QuickDraft } from "@/domain/quick-capture";
import { isAiConfigured } from "@/server/ai/config";
import type { FeatureDeps } from "@/server/ai/features";
import { AiLimitError } from "@/server/ai/limits";
import { capturePrompt, captureSchema } from "@/server/ai/prompts/capture";
import { AiError, runAI } from "@/server/ai/run";
import * as t from "@/server/db/schema";
import type { Tx } from "@/server/db/with-user";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const iso = (s: string) => (isIsoDate(s.trim()) ? s.trim() : null);
const text = (s: string) => s.trim() || null;

/** Reads the line with the fast model, keeping only dates that make sense. */
async function readWithAi(deps: FeatureDeps, userId: string, line: string, today: IsoDate, known: string[]): Promise<QuickDraft> {
  const r = await runAI(
    {
      userId,
      feature: "capture",
      tier: "fast",
      schema: captureSchema,
      maxTokens: 800,
      prompt: capturePrompt({ line, today, weekday: WEEKDAYS[weekday(today)], known }),
    },
    deps,
  );
  const o = r.output;
  const touchedOn = iso(o.touchDate);
  return {
    name: text(o.name),
    company: text(o.company),
    position: text(o.position),
    touch:
      o.touched && text(o.name)
        ? {
            type: o.touchType,
            occurredOn: touchedOn && touchedOn <= today ? touchedOn : today,
            summary: line,
          }
        : null,
    promises: o.promises
      .filter((p) => p.text.trim())
      .slice(0, 5)
      .map((p) => ({ text: p.text.trim(), owner: p.owner, dueOn: iso(p.due) })),
    followUpOn: iso(o.followUpDate),
  };
}

type Known = { id: string; name: string; company: string | null; position: string | null; spaceId: string; spaceName: string; inSpace: boolean };

/**
 * People whose name has one of these words (or one close to it, for misheard names), across every
 * Space, each with one Space they belong to: the chosen Space when they're in it.
 */
async function peopleNamed(tx: Tx, words: string[], spaceId: string, limit: number): Promise<Known[]> {
  if (!words.length) return [];
  const like = words.map((w) => `%${w.replace(/[\\%_]/g, (m) => `\\${m}`)}%`);
  const rows = await tx.execute<{ id: string; name: string; company: string | null; position: string | null; space_id: string; space_name: string; in_space: boolean }>(sql`
    select distinct on (p.id) p.id, p.name, p.company, p.position, s.id as space_id, s.name as space_name, (s.id = ${spaceId}) as in_space
    from ${t.people} p
    join ${t.personSpaces} ps on ps.person_id = p.id and ps.archived_at is null
    join ${t.spaces} s on s.id = ps.space_id
    where p.deleted_at is null
      and (p.name ilike any(array(select jsonb_array_elements_text(${JSON.stringify(like)}::jsonb)))
        or exists (select 1 from unnest(string_to_array(lower(p.name), ' ')) part, jsonb_array_elements_text(${JSON.stringify(words)}::jsonb) w where length(w) >= 4 and similarity(part, w) >= 0.4))
    order by p.id, (s.id = ${spaceId}) desc
    limit ${limit}`);
  return rows.map((r) => ({ id: r.id, name: r.name, company: r.company, position: r.position, spaceId: r.space_id, spaceName: r.space_name, inSpace: r.in_space }));
}

/**
 * The people this name could be, best first. People in the chosen Space are offered on any
 * likeness; people in your other Spaces only when a word of the name matches or nearly does.
 * Never merges: the user picks, though one clear match is picked for them.
 */
export async function nameCandidates(tx: Tx, spaceId: string, name: string | null): Promise<{ candidates: QuickCandidate[]; suggestedId: string | null }> {
  const words = name ? nameTokens(name) : [];
  if (!words.length) return { candidates: [], suggestedId: null };
  const scored = (await peopleNamed(tx, words, spaceId, 40))
    .map((p) => ({ ...p, score: nameScore(name ?? "", p.name) }))
    .filter((p) => (p.inSpace ? p.score > MATCH.none : p.score >= MATCH.close))
    .sort((a, b) => b.score - a.score || Number(b.inSpace) - Number(a.inSpace) || a.name.localeCompare(b.name))
    .slice(0, 5);
  return {
    candidates: scored.map((p) => ({
      id: p.id,
      name: p.name,
      detail: [p.position, p.company].filter(Boolean).join(" at "),
      spaceId: p.spaceId,
      ...(p.inSpace ? {} : { space: p.spaceName }),
    })),
    suggestedId: clearPick(scored),
  };
}

/** Names of people you know that this line might mention, for the model to match against. */
export async function knownNamesIn(tx: Tx, line: string, spaceId: string): Promise<string[]> {
  const words = lineWords(line);
  const people = await peopleNamed(tx, words, spaceId, 60);
  return people
    .map((p) => ({ name: p.name, score: Math.max(...words.map((w) => nameScore(w, p.name))) }))
    .filter((p) => p.score >= MATCH.close)
    .sort((a, b) => b.score - a.score)
    .slice(0, 15)
    .map((p) => p.name);
}

/**
 * Turns one line into a draft to review. Uses the fast model when AI is set up and under its
 * limit, and the rules parser otherwise (or if the model fails), so capture always works.
 */
export async function readQuickCapture(tx: Tx, deps: FeatureDeps, userId: string, input: { line: string; spaceId: string; today: IsoDate }): Promise<QuickReadResult> {
  const known = await knownNamesIn(tx, input.line, input.spaceId);
  let draft = parseQuickCapture(input.line, input.today);
  let source: QuickReadResult["source"] = "rules";
  if (deps.client || isAiConfigured()) {
    try {
      draft = await readWithAi(deps, userId, input.line, input.today, known);
      source = "ai";
    } catch (e) {
      if (!(e instanceof AiError) && !(e instanceof AiLimitError)) console.error("quick capture AI failed", e);
    }
  }
  // The rules parser only sees capitalised names, so a spoken "met tolu" finds nobody: use the one
  // person you know whose name is in the line, if there's exactly one.
  if (source === "rules" && !draft.name && known.length === 1) draft = { ...draft, name: known[0] };
  const parsed = quickDraftSchema.parse(draft);
  return { draft: parsed, source, ...(await nameCandidates(tx, input.spaceId, parsed.name)) };
}
