import "server-only";
import { and, eq, inArray, isNull } from "drizzle-orm";
import type { InputAction, InputPerson, InputPlan } from "@/contracts/input";
import { isIsoDate, weekday, type IsoDate } from "@/domain/dates";
import { nameTokens } from "@/domain/name-match";
import { parseQuickCapture } from "@/domain/quick-capture";
import { isAiConfigured } from "@/server/ai/config";
import type { FeatureDeps } from "@/server/ai/features";
import { AiLimitError } from "@/server/ai/limits";
import { type InputModelOutput, inputPrompt, inputSchema } from "@/server/ai/prompts/input";
import { AiError, runAI } from "@/server/ai/run";
import * as t from "@/server/db/schema";
import type { Tx } from "@/server/db/with-user";
import { knownNamesIn, nameCandidates } from "./quick";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const iso = (s: string) => (isIsoDate(s.trim()) ? s.trim() : null);
const clean = (s: string) => s.trim();

/** Words that carry meaning, for matching a promise or a goal to what was said. */
const STOP = new Set("the a an to of for and with my me i my our your on in at by from about it this that be is are was will".split(" "));
const words = (s: string) => new Set(nameTokens(s).filter((w) => w.length > 2 && !STOP.has(w)));
function overlap(a: string, b: string) {
  const x = words(a);
  let n = 0;
  for (const w of words(b)) if (x.has(w) || [...x].some((v) => v.length > 4 && w.length > 4 && (v.startsWith(w.slice(0, 5)) || w.startsWith(v.slice(0, 5))))) n++;
  return n;
}
/** The item whose words best match, if any word matches at all. */
function bestMatch<T extends { text: string }>(said: string, items: T[]): T | null {
  let best: T | null = null;
  let score = 0;
  for (const it of items) {
    const s = overlap(said, it.text);
    if (s > score) [best, score] = [it, s];
  }
  return best;
}

async function readWithAi(deps: FeatureDeps, userId: string, line: string, today: IsoDate, known: string[], goals: string[]): Promise<InputModelOutput> {
  const r = await runAI(
    {
      userId,
      feature: "capture",
      tier: "fast",
      schema: inputSchema,
      maxTokens: 2000,
      prompt: inputPrompt({ line, today, weekday: WEEKDAYS[weekday(today)], known, goals }),
    },
    deps,
  );
  return r.output;
}

/** Without AI: the quick-capture rules read the note as one person, a touch and promises. */
function readWithRules(line: string, today: IsoDate, known: string[]): InputModelOutput {
  const d = parseQuickCapture(line, today);
  const name = d.name ?? (known.length === 1 ? known[0] : "");
  const blank = { touchType: "other" as const, date: "", text: "", owner: "me" as const, everyDays: 0, goal: "" };
  return {
    people: [{ ref: "p1", name, description: "", position: d.position ?? "", company: d.company ?? "", metAt: "" }],
    actions: [
      ...(d.touch ? [{ ...blank, kind: "touch" as const, person: "p1", touchType: d.touch.type, date: d.touch.occurredOn ?? today, text: line }] : []),
      ...d.promises.map((p) => ({ ...blank, kind: "promise" as const, person: "p1", text: p.text, owner: p.owner, date: p.dueOn ?? "" })),
      ...(d.followUpOn ? [{ ...blank, kind: "follow_up" as const, person: "p1", date: d.followUpOn }] : []),
    ],
    notHandled: "",
  };
}

/**
 * Reads what you said on the Input screen into a plan to confirm: the people it's about (with the
 * people you already have who fit), and what to record for each. Nothing is saved here.
 */
export async function readInput(tx: Tx, deps: FeatureDeps, userId: string, input: { line: string; spaceId: string; today: IsoDate }): Promise<InputPlan> {
  const [known, goals] = await Promise.all([
    knownNamesIn(tx, input.line, input.spaceId),
    tx
      .select({ id: t.goals.id, text: t.goals.text })
      .from(t.goals)
      .where(and(isNull(t.goals.archivedAt), eq(t.goals.active, true), eq(t.goals.example, false))),
  ]);
  let out = readWithRules(input.line, input.today, known);
  let source: InputPlan["source"] = "rules";
  if (deps.client || isAiConfigured()) {
    try {
      out = await readWithAi(deps, userId, input.line, input.today, known, goals.map((g) => g.text));
      source = "ai";
    } catch (e) {
      if (!(e instanceof AiError) && !(e instanceof AiLimitError)) console.error("input AI failed", e);
    }
  }

  // People: keep everyone the note is about, with the people you already have who could be them.
  const refs = new Set<string>();
  const people: InputPerson[] = [];
  for (const p of out.people.slice(0, 8)) {
    if (!p.ref || refs.has(p.ref)) continue;
    refs.add(p.ref);
    const name = clean(p.name);
    const match = name ? await nameCandidates(tx, input.spaceId, name) : { candidates: [], suggestedId: null };
    people.push({ ref: p.ref, name, description: clean(p.description), position: clean(p.position), company: clean(p.company), metAt: clean(p.metAt), ...match });
  }

  // Open promises of the people we're fairly sure about, to match "done" and "progress" to.
  const sure = people.flatMap((p) => (p.suggestedId ? [p.suggestedId] : []));
  const open = sure.length
    ? await tx
        .select({ id: t.commitments.id, personId: t.commitments.personId, text: t.commitments.text })
        .from(t.commitments)
        .where(and(inArray(t.commitments.personId, sure), isNull(t.commitments.doneAt)))
    : [];
  const suggestedFor = (ref: string) => people.find((p) => p.ref === ref)?.suggestedId ?? null;

  const actions: InputAction[] = [];
  out.actions.forEach((a, i) => {
    if (!refs.has(a.person)) return;
    const key = `a${i}`;
    const text = clean(a.text);
    switch (a.kind) {
      case "touch":
        return void actions.push({ key, kind: "touch", person: a.person, type: a.touchType, date: (iso(a.date) ?? input.today) > input.today ? input.today : (iso(a.date) ?? input.today), summary: text || input.line });
      case "promise":
        return void (text && actions.push({ key, kind: "promise", person: a.person, text, owner: a.owner, due: iso(a.date) }));
      case "follow_up": {
        const date = iso(a.date);
        return void (date && actions.push({ key, kind: "follow_up", person: a.person, date }));
      }
      case "keep_in_touch": {
        const every = Math.round(a.everyDays);
        return void (every >= 1 && every <= 365 && actions.push({ key, kind: "keep_in_touch", person: a.person, everyDays: every }));
      }
      case "promise_done":
      case "promise_progress": {
        if (!text) return;
        const who = suggestedFor(a.person);
        const found = who ? bestMatch(text, open.filter((c) => c.personId === who)) : null;
        return void actions.push({ key, kind: a.kind, person: a.person, text, promiseId: found?.id ?? null, promiseText: found?.text ?? null });
      }
      case "goal_link": {
        const said = clean(a.goal);
        if (!said) return;
        const exact = goals.find((g) => g.text.toLowerCase() === said.toLowerCase());
        return void actions.push({ key, kind: "goal_link", person: a.person, goal: said, goalId: (exact ?? bestMatch(said, goals))?.id ?? null });
      }
    }
  });

  return { source, people, actions, notHandled: clean(out.notHandled) || null, goals };
}
