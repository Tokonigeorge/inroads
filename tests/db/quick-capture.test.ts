import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readQuickCapture } from "@/server/capture/quick";
import type { Tx } from "@/server/db/with-user";
import { createPerson } from "@/server/repos/people";
import { listSpaces } from "@/server/repos/spaces";
import { fakeAnthropic, promptText } from "../fixtures/fake-anthropic";
import { connect, createUser } from "./helpers";

process.env.ANTHROPIC_API_KEY ??= "test-key";
const { sql, db, sys } = connect();
const today = "2026-10-24";
let user: { id: string };
let work: string;
let personal: string;
const ada = randomUUID();
afterAll(() => sql.end());
const as = <T,>(fn: (tx: Tx) => Promise<T>) => db.withUser(user.id, fn);

beforeAll(async () => {
  user = await createUser(sql, "Quick Capturer");
  const spaces = await as((tx) => listSpaces(tx));
  work = spaces.find((s) => s.kind === "work")!.id;
  personal = spaces.find((s) => s.kind === "personal")!.id;
  await as((tx) => createPerson(tx, user.id, { id: ada, identity: { name: "Ada Obi", company: "Paystack" }, membership: { spaceId: work } }, today));
  await as((tx) => createPerson(tx, user.id, { id: randomUUID(), identity: { name: "Adaku Eze" }, membership: { spaceId: personal } }, today));
});

const read = (line: string, client: ReturnType<typeof fakeAnthropic>["client"], spaceId = work) => as((tx) => readQuickCapture(tx, { client, sys }, user.id, { line, spaceId, today }));

describe("quick capture", () => {
  it("reads the line with the fast model and picks the one person who clearly fits", async () => {
    const fake = fakeAnthropic(() => ({
      json: { name: "Ada", company: "Paystack", position: "Partnerships", touched: true, touchType: "meeting", touchDate: "2026-10-24", promises: [{ text: "Intro to Tola", owner: "me", due: "2026-10-30" }], followUpDate: "not a date" },
    }));
    const r = await read("Met Ada, partnerships @ Paystack, wants intro to Tola by Friday", fake.client);
    expect(r.source).toBe("ai");
    expect(fake.calls[0].model).toBe("claude-haiku-5-5");
    expect(promptText(fake.calls[0])).toContain("Today is Saturday 2026-10-24");
    expect(r.draft).toMatchObject({ name: "Ada", touch: { type: "meeting", occurredOn: today }, promises: [{ text: "Intro to Tola", owner: "me", dueOn: "2026-10-30" }], followUpOn: null });
    expect(r.candidates).toEqual([{ id: ada, name: "Ada Obi", detail: "Paystack", spaceId: work }]);
    // "Ada" is every word given, and nobody else fits as well, so Ada Obi is picked for you.
    expect(r.suggestedId).toBe(ada);
    // Adaku is only in Personal and only shares letters, so she isn't offered for a Work capture.
    expect(r.candidates.map((c) => c.name)).not.toContain("Adaku Eze");
    // The model is told who you already know that the line might mean.
    expect(promptText(fake.calls[0])).toContain("PEOPLE I ALREADY KNOW");
    expect(promptText(fake.calls[0])).toContain("- Ada Obi");
  });

  it("finds people in your other Spaces, by surname or a near miss, and labels where they are", async () => {
    const tolu = randomUUID();
    await as((tx) => createPerson(tx, user.id, { id: tolu, identity: { name: "Toluwani Adeyemi" }, membership: { spaceId: personal } }, today));
    const said = (name: string) => fakeAnthropic(() => ({ json: { name, company: "", position: "", touched: true, touchType: "call", touchDate: "", promises: [], followUpDate: "" } }));
    // Captured in Work, but Toluwani is only in Personal: still offered, with her Space named, and picked.
    const near = await read("Called Tolu about the event", said("Tolu").client);
    expect(near.candidates).toEqual([{ id: tolu, name: "Toluwani Adeyemi", detail: "", spaceId: personal, space: "Personal" }]);
    expect(near.suggestedId).toBeNull(); // a near miss is offered, never picked for you
    const surname = await read("Called Adeyemi", said("Adeyemi").client);
    expect(surname.suggestedId).toBe(tolu);
    // Two people could be "Ada": you choose.
    await as((tx) => createPerson(tx, user.id, { id: randomUUID(), identity: { name: "Ada Lovelace" }, membership: { spaceId: work } }, today));
    const two = await read("Met Ada", said("Ada").client);
    expect(two.candidates.map((c) => c.name)).toEqual(["Ada Lovelace", "Ada Obi"]);
    expect(two.suggestedId).toBeNull();
  });

  it("finds a known name in a spoken, lowercase line when the model isn't available", async () => {
    const refused = fakeAnthropic(() => ({ text: "", stop: "refusal" }));
    const r = await read("had coffee with toluwani yesterday", refused.client);
    expect(r.source).toBe("rules");
    expect(r.draft.name).toBe("Toluwani Adeyemi");
    expect(r.suggestedId).not.toBeNull();
  });

  it("never dates a touch in the future", async () => {
    const fake = fakeAnthropic(() => ({ json: { name: "Ada", company: "", position: "", touched: true, touchType: "call", touchDate: "2026-12-01", promises: [], followUpDate: "" } }));
    expect((await read("Called Ada", fake.client)).draft.touch?.occurredOn).toBe(today);
  });

  it("falls back to the rules parser when the model fails or the limit is reached", async () => {
    const refused = fakeAnthropic(() => ({ text: "", stop: "refusal" }));
    const r = await read("Coffee with Ada yesterday, I'll send the deck tomorrow", refused.client);
    expect(r.source).toBe("rules");
    expect(r.draft).toMatchObject({ name: "Ada", touch: { type: "coffee", occurredOn: "2026-10-23" }, promises: [{ text: "Send the deck", owner: "me", dueOn: "2026-10-25" }] });
    expect(r.candidates.map((c) => c.id)).toContain(ada);

    for (let i = 0; i < 60; i++) await sql`insert into ai_usage (user_id, feature, model, cost_micro_usd) values (${user.id}, 'capture', 'm', 0)`;
    const unused = fakeAnthropic(() => ({ text: "x" }));
    expect((await read("Met Ada", unused.client)).source).toBe("rules");
    expect(unused.calls).toHaveLength(0);
  });
});
