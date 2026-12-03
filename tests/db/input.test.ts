import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readInput } from "@/server/capture/input";
import type { Tx } from "@/server/db/with-user";
import { createGoal } from "@/server/repos/goals";
import { addPromise, createPerson, setKeepInTouch } from "@/server/repos/people";
import { listSpaces } from "@/server/repos/spaces";
import { fakeAnthropic, promptText } from "../fixtures/fake-anthropic";
import { connect, createUser } from "./helpers";

process.env.ANTHROPIC_API_KEY ??= "test-key";
const { sql, db, sys } = connect();
const today = "2026-12-03";
let user: { id: string };
let work: string;
const ada = randomUUID();
const deck = randomUUID();
let goal: string;
afterAll(() => sql.end());
const as = <T,>(fn: (tx: Tx) => Promise<T>) => db.withUser(user.id, fn);

beforeAll(async () => {
  user = await createUser(sql, "Input Owner");
  work = (await as((tx) => listSpaces(tx))).find((s) => s.kind === "work")!.id;
  await as((tx) => createPerson(tx, user.id, { id: ada, identity: { name: "Ada Obi" }, membership: { spaceId: work } }, today));
  await as((tx) => addPromise(tx, user.id, { id: deck, personId: ada, spaceId: work, text: "Send Ada the lookbook", owner: "me" }));
  const g = await as((tx) => createGoal(tx, user.id, { spaceId: work, text: "Launch my furniture collection", type: "other", priority: 1, weeklyTarget: 3, stages: null }));
  if (!g.ok) throw new Error(g.message);
  goal = g.data.id;
});

const blank = { touchType: "other", date: "", text: "", owner: "me", everyDays: 0, goal: "" };

// Bukola's own voice notes (3 Dec), with the answer a careful model would give.
const NOTE =
  "Just had coffee with Ada and we spoke about basically blah blah blah, the launch, and set like a reminder to maybe touch base every 2 weeks. Oh and I sent her the lookbook. Then I went to Art X Africa and saw a chair somebody was working on, by this creative lead, had a little chat with her, I'd like reminders to stay in contact, seems like a good lead for launching my collection.";
const answer = {
  people: [
    { ref: "p1", name: "Ada Obi", description: "", position: "", company: "", metAt: "" },
    { ref: "p2", name: "", description: "creative lead who made the chair", position: "Creative lead", company: "", metAt: "Art X Africa" },
  ],
  actions: [
    { ...blank, kind: "touch", person: "p1", touchType: "coffee", date: today, text: "Talked about the launch." },
    { ...blank, kind: "keep_in_touch", person: "p1", everyDays: 14 },
    { ...blank, kind: "promise_done", person: "p1", text: "sent her the lookbook" },
    { ...blank, kind: "touch", person: "p2", touchType: "event", date: today, text: "Chatted about her chair." },
    { ...blank, kind: "keep_in_touch", person: "p2", everyDays: 30 },
    { ...blank, kind: "goal_link", person: "p2", goal: "launching my collection" },
  ],
  notHandled: "",
};

describe("Input", () => {
  it("reads a rambling note into people and actions, matching who you know, the promise and the goal", async () => {
    const fake = fakeAnthropic(() => ({ json: answer }));
    const plan = await as((tx) => readInput(tx, { client: fake.client, sys }, user.id, { line: NOTE, spaceId: work, today }));
    expect(plan.source).toBe("ai");
    // The model saw who you know and your goals.
    const prompt = promptText(fake.calls[0]);
    expect(prompt).toContain("- Ada Obi");
    expect(prompt).toContain("- Launch my furniture collection");

    const [p1, p2] = plan.people;
    expect(p1).toMatchObject({ name: "Ada Obi", suggestedId: ada });
    // No name yet: kept, described, with where you met.
    expect(p2).toMatchObject({ name: "", description: "creative lead who made the chair", metAt: "Art X Africa", candidates: [], suggestedId: null });

    const kinds = plan.actions.map((a) => `${a.person}:${a.kind}`);
    expect(kinds).toEqual(["p1:touch", "p1:keep_in_touch", "p1:promise_done", "p2:touch", "p2:keep_in_touch", "p2:goal_link"]);
    expect(plan.actions[2]).toMatchObject({ kind: "promise_done", promiseId: deck, promiseText: "Send Ada the lookbook" });
    expect(plan.actions[5]).toMatchObject({ kind: "goal_link", goalId: goal });
    expect(plan.notHandled).toBeNull();
  });

  it("drops actions for people it didn't list and rhythms that make no sense, and says what it can't do", async () => {
    const fake = fakeAnthropic(() => ({
      json: {
        people: [{ ref: "p1", name: "Ada", description: "", position: "", company: "", metAt: "" }],
        actions: [
          { ...blank, kind: "keep_in_touch", person: "p1", everyDays: 0 },
          { ...blank, kind: "touch", person: "p9", touchType: "call" },
          { ...blank, kind: "touch", person: "p1", touchType: "call", date: "2027-01-01", text: "" },
        ],
        notHandled: "You asked how to raise a seed round.",
      },
    }));
    const plan = await as((tx) => readInput(tx, { client: fake.client, sys }, user.id, { line: "Called Ada. How do I raise a seed round?", spaceId: work, today }));
    expect(plan.actions).toEqual([{ key: "a2", kind: "touch", person: "p1", type: "call", date: today, summary: "Called Ada. How do I raise a seed round?" }]);
    expect(plan.notHandled).toBe("You asked how to raise a seed round.");
  });

  it("still works without AI: one person, a touch and promises from the rules", async () => {
    const refused = fakeAnthropic(() => ({ text: "", stop: "refusal" }));
    const plan = await as((tx) => readInput(tx, { client: refused.client, sys }, user.id, { line: "Coffee with Ada yesterday, I'll send the deck tomorrow", spaceId: work, today }));
    expect(plan.source).toBe("rules");
    expect(plan.people[0]).toMatchObject({ name: "Ada", suggestedId: ada });
    expect(plan.actions.map((a) => a.kind)).toEqual(["touch", "promise"]);
  });

  it("sets how often to keep in touch, for that Space only", async () => {
    expect(await as((tx) => setKeepInTouch(tx, { personId: ada, spaceId: work, cadenceDays: 14 }))).toEqual({ ok: true, data: { id: ada } });
    const [row] = await sql`select cadence_days from person_spaces where person_id = ${ada} and space_id = ${work}`;
    expect(row.cadence_days).toBe(14);
  });
});
