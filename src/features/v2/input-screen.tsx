"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { InputAction, InputPerson, InputPlan } from "@/contracts/input";
import { touchTypeLabels, touchTypes, type TouchType } from "@/contracts/people";
import { VoiceButton } from "@/features/capture/voice";
import { sendCapture } from "@/features/offline/outbox";
import { useSpaces } from "@/features/people/quick-add-person";
import { everyLabel, inputCaptures, type InputReviewBlock, type InputWho } from "./input-plan";

const MAX = 4000;
const RHYTHMS = [7, 14, 30, 60, 90];
type Saved = { people: { id: string; name: string }[]; lines: string[]; queued: boolean };

/**
 * The Input screen (Inroads 2, step 3): say or type what happened, Inroads sorts it into the people
 * it's about and what to remember for each, and you confirm it in one tap. Nothing is saved before.
 */
export function InputScreen() {
  const params = useSearchParams();
  const { data: spaces } = useSpaces();
  const spaceId = spaces?.selectedId ?? spaces?.spaces[0]?.id ?? "";
  const [line, setLine] = useState("");
  const [plan, setPlan] = useState<(InputPlan & { line: string }) | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const lastRead = useRef<string | null>(null);
  const fromDock = params.get("line");

  async function read(text: string) {
    const said = text.trim();
    if (said.length < 2) return setError("Say or type what happened first.");
    if (!spaceId) return setError("Couldn't load your Spaces. Try again.");
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/v1/input/read", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ line: said, spaceId }) });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; plan?: InputPlan; message?: string };
      if (res.ok && body.ok && body.plan) setPlan({ ...body.plan, line: said });
      else setError(body.message ?? "That couldn't be read. Try again.");
    } catch {
      setError("You're offline. Inroads needs a connection to read this; try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  // Arriving from the bottom input with a line: read it straight away (once per line).
  useEffect(() => {
    if (!spaceId || !fromDock || lastRead.current === fromDock) return;
    lastRead.current = fromDock;
    setSaved(null);
    setLine(fromDock);
    void read(fromDock);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spaceId, fromDock]);

  function submit(e: FormEvent) {
    e.preventDefault();
    void read(line);
  }

  if (saved)
    return (
      <section className="v2-sec" aria-label="Saved">
        <div className="ir-receipt" role="status">
          {saved.lines.map((l) => (
            <p key={l} className="ir-receipt__line">
              <span className="ir-receipt__tick" aria-hidden>
                ✓
              </span>
              {l}
            </p>
          ))}
          {saved.queued ? <p className="v2-hint">Saved on this phone. It&apos;ll sync when you&apos;re back online.</p> : null}
          <div className="ir-receipt__chips">
            {saved.people.map((p) => (
              <Link key={p.id} href={`/people/${p.id}`} className="ir-chip">
                Open {p.name.split(/\s+/)[0]}
              </Link>
            ))}
          </div>
        </div>
        <button
          type="button"
          className="ir-btn ir-btn--primary"
          onClick={() => {
            setSaved(null);
            setPlan(null);
            setLine("");
          }}
        >
          Tell Inroads something else
        </button>
      </section>
    );

  if (plan) return <Confirm plan={plan} spaceId={spaceId} onBack={() => setPlan(null)} onSaved={setSaved} />;

  return (
    <form ref={form} onSubmit={submit} className="v2-sec" noValidate aria-label="Tell Inroads what happened">
      <label className="v2-hint" htmlFor="v2-note">
        Say it the way you&apos;d tell a friend: who you met, what you talked about, what you promised, how often to keep in touch.
      </label>
      <textarea
        id="v2-note"
        className="v2-note"
        value={line}
        onChange={(e) => setLine(e.target.value.slice(0, MAX))}
        rows={5}
        maxLength={MAX}
        placeholder="Had coffee with Ada, we talked about the launch. Keep in touch every 2 weeks…"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "v2-note-error" : undefined}
      />
      {error ? (
        <p id="v2-note-error" className="v2-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="v2-row-actions">
        <button type="submit" className="ir-btn ir-btn--primary" disabled={busy}>
          {busy ? "Reading…" : "Read it"}
        </button>
        <VoiceButton
          disabled={busy}
          onText={(text) => setLine(text.slice(0, MAX))}
          onDone={(text) => {
            setLine(text.slice(0, MAX));
            void read(text);
          }}
        />
      </div>
    </form>
  );
}

function defaultWho(p: InputPerson, spaceId: string): InputWho {
  const c = p.candidates.find((x) => x.id === p.suggestedId);
  return c ? { kind: "existing", id: c.id, name: c.name, spaceId: c.spaceId } : { kind: "new", name: p.name, position: p.position, company: p.company, whereMet: p.metAt, spaceId };
}

/** One card per person: who they are, and each thing to remember, ticked by default. */
function Confirm({ plan, spaceId, onBack, onSaved }: { plan: InputPlan & { line: string }; spaceId: string; onBack: () => void; onSaved: (s: Saved) => void }) {
  const [who, setWho] = useState<Record<string, InputWho>>(() => Object.fromEntries(plan.people.map((p) => [p.ref, defaultWho(p, spaceId)])));
  const [actions, setActions] = useState<InputAction[]>(plan.actions);
  const [off, setOff] = useState<Set<string>>(() => new Set(plan.actions.filter((a) => (a.kind === "promise_done" || a.kind === "promise_progress") && !a.promiseId).map((a) => a.key)));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const edit = (key: string, patch: Partial<InputAction>) => setActions((as) => as.map((a) => (a.key === key ? ({ ...a, ...patch } as InputAction) : a)));

  async function save() {
    const blocks: InputReviewBlock[] = plan.people.map((p) => ({ who: who[p.ref], actions: actions.filter((a) => a.person === p.ref && !off.has(a.key)) }));
    const unnamed = blocks.find((b) => b.who.kind === "new" && !b.who.name.trim() && b.actions.length);
    if (unnamed) return setError("Add a name for everyone you're saving, or untick what's under them.");
    const { captures, people } = inputCaptures(blocks);
    if (!captures.length) return setError("Nothing is ticked to save.");
    setError(null);
    setBusy(true);
    let queued = false;
    for (const c of captures) {
      const r = await sendCapture(c);
      if (!r.ok) {
        setBusy(false);
        return setError(r.message);
      }
      queued ||= r.queued;
    }
    setBusy(false);
    onSaved({ people, queued, lines: receiptLines(blocks, plan) });
  }

  return (
    <section className="v2-sec" aria-label="Check what Inroads understood">
      <p className="v2-hint">
        {plan.source === "ai" ? "Here's what I got. " : "Read without AI, so check it closely. "}Untick anything that&apos;s wrong, then save.{" "}
        <button type="button" className="v2-link" onClick={onBack}>
          Change what I said
        </button>
      </p>
      {plan.people.length ? null : <p className="v2-say">I couldn&apos;t tell who this was about. Change what you said and name the person.</p>}
      {plan.people.map((p) => (
        <PersonCard
          key={p.ref}
          person={p}
          who={who[p.ref]}
          onWho={(w) => setWho((s) => ({ ...s, [p.ref]: w }))}
          spaceId={spaceId}
          actions={actions.filter((a) => a.person === p.ref)}
          off={off}
          toggle={(k) => setOff((s) => (s.has(k) ? new Set([...s].filter((x) => x !== k)) : new Set([...s, k])))}
          edit={edit}
          goals={plan.goals}
        />
      ))}
      {plan.notHandled ? (
        <div className="ir-msg">
          <span className="ir-mark" style={{ ["--size" as string]: "26px" }} />
          <p className="ir-bubble">{plan.notHandled} That isn&apos;t something I can do from here yet.</p>
        </div>
      ) : null}
      {error ? (
        <p className="v2-error" role="alert">
          {error}
        </p>
      ) : null}
      {plan.people.length ? (
        <button type="button" className="ir-btn ir-btn--primary" onClick={save} disabled={busy}>
          {busy ? "Saving…" : "Save all"}
        </button>
      ) : null}
    </section>
  );
}

function PersonCard(props: {
  person: InputPerson;
  who: InputWho;
  onWho: (w: InputWho) => void;
  spaceId: string;
  actions: InputAction[];
  off: Set<string>;
  toggle: (key: string) => void;
  edit: (key: string, patch: Partial<InputAction>) => void;
  goals: { id: string; text: string }[];
}) {
  const { person: p, who, onWho, spaceId } = props;
  const uid = useId();
  const newWho = (patch: Partial<Extract<InputWho, { kind: "new" }>> = {}): InputWho => ({
    kind: "new",
    name: p.name,
    position: p.position,
    company: p.company,
    whereMet: p.metAt,
    spaceId,
    ...(who.kind === "new" ? who : {}),
    ...patch,
  });
  const label = who.kind === "existing" ? who.name : who.name || p.description || "Someone new";
  return (
    <article className="v2-confirm" aria-label={label}>
      <div className="v2-confirm__who">
        <span className="ir-av ir-av--sun" style={{ ["--size" as string]: "40px" }} aria-hidden>
          {initials(label)}
        </span>
        <div>
          <h2 className="v2-confirm__name">{label}</h2>
          <p className="v2-confirm__meta">{[p.description && who.kind === "new" && p.name ? p.description : null, p.metAt ? `Met at ${p.metAt}` : null].filter(Boolean).join(" · ") || (who.kind === "existing" ? "Already in Inroads" : "New to Inroads")}</p>
        </div>
      </div>
      {p.candidates.length ? (
        <fieldset className="v2-choose">
          <legend className="v2-hint">Who is this?</legend>
          {p.candidates.map((c) => (
            <label key={c.id}>
              <input type="radio" name={`${uid}-who`} checked={who.kind === "existing" && who.id === c.id} onChange={() => onWho({ kind: "existing", id: c.id, name: c.name, spaceId: c.spaceId })} />
              <span>
                {c.name}
                {c.detail ? <span className="v2-muted"> · {c.detail}</span> : null}
                {c.space ? <span className="v2-muted"> · in {c.space}</span> : null}
              </span>
            </label>
          ))}
          <label>
            <input type="radio" name={`${uid}-who`} checked={who.kind === "new"} onChange={() => onWho(newWho())} />
            <span>Someone new</span>
          </label>
        </fieldset>
      ) : null}
      {who.kind === "new" ? (
        <div className="v2-fields">
          <label>
            <span>Name</span>
            <input value={who.name} onChange={(e) => onWho(newWho({ name: e.target.value }))} placeholder={p.name ? "" : "What's their name?"} maxLength={120} />
          </label>
          <label>
            <span>Role</span>
            <input value={who.position} onChange={(e) => onWho(newWho({ position: e.target.value }))} maxLength={120} />
          </label>
          <label>
            <span>Company</span>
            <input value={who.company} onChange={(e) => onWho(newWho({ company: e.target.value }))} maxLength={120} />
          </label>
        </div>
      ) : null}
      <ul className="v2-acts">
        {props.actions.map((a) => (
          <ActionRow key={a.key} a={a} on={!props.off.has(a.key)} toggle={() => props.toggle(a.key)} edit={(patch) => props.edit(a.key, patch)} goals={props.goals} first={label.split(/\s+/)[0]} />
        ))}
      </ul>
    </article>
  );
}

function ActionRow({ a, on, toggle, edit, goals, first }: { a: InputAction; on: boolean; toggle: () => void; edit: (patch: Partial<InputAction>) => void; goals: { id: string; text: string }[]; first: string }) {
  const id = useId();
  const blocked = (a.kind === "promise_done" || a.kind === "promise_progress") && !a.promiseId;
  const title = {
    touch: "Log a touch",
    promise: a.kind === "promise" && a.owner === "them" ? `${first} owes you` : "You owe",
    follow_up: "Follow up",
    keep_in_touch: "Keep in touch",
    promise_done: "Mark a promise done",
    promise_progress: "Note progress",
    goal_link: "Add to a goal",
  }[a.kind];
  return (
    <li className="v2-act" data-off={on ? undefined : ""}>
      <input id={id} type="checkbox" checked={on} onChange={toggle} disabled={blocked} />
      <div className="v2-act__body">
        <label htmlFor={id} className="v2-act__title">
          {title}
        </label>
        {a.kind === "touch" ? (
          <>
            <div className="v2-inline">
              <select aria-label="How" value={a.type} onChange={(e) => edit({ type: e.target.value as TouchType })}>
                {touchTypes.map((t) => (
                  <option key={t} value={t}>
                    {touchTypeLabels[t]}
                  </option>
                ))}
              </select>
              <input aria-label="When" type="date" value={a.date} onChange={(e) => edit({ date: e.target.value })} />
            </div>
            <textarea aria-label="What you talked about" rows={2} value={a.summary} onChange={(e) => edit({ summary: e.target.value })} />
          </>
        ) : a.kind === "promise" ? (
          <div className="v2-inline">
            <input aria-label="Promise" value={a.text} onChange={(e) => edit({ text: e.target.value })} />
            <input aria-label="Due" type="date" value={a.due ?? ""} onChange={(e) => edit({ due: e.target.value || null })} />
          </div>
        ) : a.kind === "follow_up" ? (
          <input aria-label="Follow up on" type="date" value={a.date} onChange={(e) => edit({ date: e.target.value })} />
        ) : a.kind === "keep_in_touch" ? (
          <select aria-label="How often" value={a.everyDays} onChange={(e) => edit({ everyDays: Number(e.target.value) })}>
            {[...new Set([...RHYTHMS, a.everyDays])].sort((x, y) => x - y).map((d) => (
              <option key={d} value={d}>
                {everyLabel(d)}
              </option>
            ))}
          </select>
        ) : a.kind === "promise_done" || a.kind === "promise_progress" ? (
          <p className="v2-muted">{a.promiseText ? `“${a.promiseText}”${a.kind === "promise_progress" ? `: ${a.text}` : ""}` : `I couldn't find an open promise for “${a.text}”. Pick the person, or add it from their page.`}</p>
        ) : a.kind === "goal_link" ? (
          goals.length ? (
            <select aria-label="Goal" value={a.goalId ?? ""} onChange={(e) => edit({ goalId: e.target.value || null })}>
              <option value="">Pick a goal (you said “{a.goal}”)</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.text}
                </option>
              ))}
            </select>
          ) : (
            <p className="v2-muted">
              You said “{a.goal}”. <Link href="/goals/new">Set up that goal</Link> first, then add them from their page.
            </p>
          )
        ) : null}
      </div>
    </li>
  );
}

function receiptLines(blocks: InputReviewBlock[], plan: InputPlan): string[] {
  const out: string[] = [];
  for (const { who, actions } of blocks) {
    const first = who.name.trim().split(/\s+/)[0];
    if (!first) continue;
    if (who.kind === "new") out.push(`Added ${who.name.trim()}${who.whereMet ? `, met at ${who.whereMet}` : ""}`);
    for (const a of actions) {
      if (a.kind === "touch") out.push(`Logged a ${touchTypeLabels[a.type].toLowerCase()} with ${first}`);
      else if (a.kind === "promise") out.push(a.owner === "me" ? `You owe ${first}: ${a.text}` : `${first} owes you: ${a.text}`);
      else if (a.kind === "follow_up") out.push(`Follow up with ${first} on ${a.date}`);
      else if (a.kind === "keep_in_touch") out.push(`Keep in touch with ${first} ${everyLabel(a.everyDays)}`);
      else if (a.kind === "promise_done" && a.promiseId) out.push(`Done: ${a.promiseText}`);
      else if (a.kind === "promise_progress" && a.promiseId) out.push(`Progress on “${a.promiseText}”`);
      else if (a.kind === "goal_link" && a.goalId) out.push(`Added ${first} to “${plan.goals.find((g) => g.id === a.goalId)?.text ?? a.goal}”`);
    }
  }
  return out;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[\p{L}\p{N}]/u.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "?";
