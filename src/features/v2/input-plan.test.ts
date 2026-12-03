import { describe, expect, it } from "vitest";
import { everyLabel, inputCaptures } from "./input-plan";

let n = 0;
const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
const WORK = "11111111-1111-4111-8111-111111111111";
const ADA = "22222222-2222-4222-8222-222222222222";
const GOAL = "33333333-3333-4333-8333-333333333333";
const PROMISE = "44444444-4444-4444-8444-444444444444";

describe("inputCaptures", () => {
  it("saves a new person first, then everything for them, and someone you know without re-adding them", () => {
    n = 0;
    const { captures, people } = inputCaptures(
      [
        {
          who: { kind: "existing", id: ADA, name: "Ada Obi", spaceId: WORK },
          actions: [
            { key: "a0", kind: "touch", person: "p1", type: "coffee", date: "2026-12-03", summary: "Talked about the launch." },
            { key: "a1", kind: "keep_in_touch", person: "p1", everyDays: 14 },
            { key: "a2", kind: "promise_done", person: "p1", text: "sent the deck", promiseId: PROMISE, promiseText: "Send the deck" },
          ],
        },
        {
          who: { kind: "new", name: "Tola Ade", position: "Creative lead", company: "", whereMet: "Art X Africa", spaceId: WORK },
          actions: [
            { key: "a3", kind: "follow_up", person: "p2", date: "2026-12-10" },
            { key: "a4", kind: "goal_link", person: "p2", goal: "Launch my collection", goalId: GOAL },
            { key: "a5", kind: "promise_progress", person: "p2", text: "waiting", promiseId: null, promiseText: null },
          ],
        },
      ],
      id,
    );
    expect(captures.map((c) => c.kind)).toEqual(["touch", "keep_in_touch", "promise_done", "person", "promise", "goal_link"]);
    expect(captures[1]).toEqual({ kind: "keep_in_touch", data: { personId: ADA, spaceId: WORK, cadenceDays: 14 } });
    expect(captures[3]).toMatchObject({ kind: "person", data: { identity: { name: "Tola Ade", position: "Creative lead" }, membership: { whereMet: "Art X Africa" } } });
    expect(captures[4]).toMatchObject({ kind: "promise", data: { text: "Follow up with Tola", owner: "me", dueOn: "2026-12-10" } });
    expect(people.map((p) => p.name)).toEqual(["Ada Obi", "Tola Ade"]);
  });

  it("skips someone with no name yet", () => {
    const { captures } = inputCaptures([{ who: { kind: "new", name: " ", position: "", company: "", whereMet: "", spaceId: WORK }, actions: [{ key: "a0", kind: "keep_in_touch", person: "p1", everyDays: 30 }] }], id);
    expect(captures).toEqual([]);
  });
});

describe("everyLabel", () => {
  it("says the rhythm plainly", () => {
    expect([7, 14, 30, 60, 10].map(everyLabel)).toEqual(["every week", "every 2 weeks", "every month", "every 2 months", "every 10 days"]);
  });
});
