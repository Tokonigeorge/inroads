import type { InputAction } from "@/contracts/input";
import type { Capture } from "@/contracts/people";

/** Who a person on the confirm card turned out to be. */
export type InputWho =
  | { kind: "existing"; id: string; name: string; spaceId: string }
  | { kind: "new"; name: string; position: string; company: string; whereMet: string; spaceId: string };

/** One person's confirmed block: who they are, and the actions you kept (already edited). */
export type InputReviewBlock = { who: InputWho; actions: InputAction[] };

/**
 * The saves for a confirmed Input card, in order: each new person first, then everything for them.
 * They go through the offline outbox, which replays in order. A follow-up date becomes a promise
 * you owe ("Follow up with Ada") so it shows on Today, as in quick capture. Actions that need
 * something you haven't chosen yet (a promise or goal to match) are skipped.
 */
export function inputCaptures(blocks: InputReviewBlock[], newId: () => string = () => crypto.randomUUID()): { captures: Capture[]; people: { id: string; name: string }[] } {
  const captures: Capture[] = [];
  const people: { id: string; name: string }[] = [];
  for (const { who, actions } of blocks) {
    const name = who.name.trim();
    if (!name) continue;
    const personId = who.kind === "existing" ? who.id : newId();
    const spaceId = who.spaceId;
    if (who.kind === "new") {
      captures.push({
        kind: "person",
        data: { id: personId, identity: { name, position: who.position, company: who.company }, membership: { spaceId, whereMet: who.whereMet } },
      });
    }
    const first = name.split(/\s+/)[0];
    for (const a of actions) {
      switch (a.kind) {
        case "touch":
          captures.push({ kind: "touch", data: { id: newId(), personId, spaceId, occurredOn: a.date, type: a.type, summary: a.summary } });
          break;
        case "promise":
          captures.push({ kind: "promise", data: { id: newId(), personId, spaceId, text: a.text.trim(), owner: a.owner, dueOn: a.due } });
          break;
        case "follow_up":
          captures.push({ kind: "promise", data: { id: newId(), personId, spaceId, text: `Follow up with ${first}`, owner: "me", dueOn: a.date } });
          break;
        case "keep_in_touch":
          captures.push({ kind: "keep_in_touch", data: { personId, spaceId, cadenceDays: a.everyDays } });
          break;
        case "promise_done":
          if (a.promiseId) captures.push({ kind: "promise_done", data: { id: a.promiseId, done: true } });
          break;
        case "promise_progress":
          if (a.promiseId) captures.push({ kind: "promise_update", data: { id: a.promiseId, updateId: newId(), text: a.text.trim() } });
          break;
        case "goal_link":
          if (a.goalId) captures.push({ kind: "goal_link", data: { personId, goalId: a.goalId } });
          break;
      }
    }
    people.push({ id: personId, name });
  }
  return { captures, people };
}

/** "every 2 weeks", "every month", "every 10 days". */
export function everyLabel(days: number) {
  if (days % 30 === 0) return days === 30 ? "every month" : `every ${days / 30} months`;
  if (days % 7 === 0) return days === 7 ? "every week" : `every ${days / 7} weeks`;
  return days === 1 ? "every day" : `every ${days} days`;
}
