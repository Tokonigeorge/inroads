import { NextResponse } from "next/server";
import { firstIssue } from "@/contracts/issues";
import { captureSchema } from "@/contracts/people";
import { autoResearch } from "@/server/ai/auto-research";
import { apiRoute, unprocessable } from "@/server/api";
import { db } from "@/server/db/client";
import { linkPeople } from "@/server/repos/goals";
import { addPromise, addPromiseUpdate, createPerson, logTouch, setKeepInTouch, setPromiseDone } from "@/server/repos/people";
import { userContext } from "@/server/user-context";

/**
 * Quick capture and Input: add a person, log a touch, add a promise, mark a promise done, note progress on one,
 * set how often to keep in touch, put someone on a goal. Every payload
 * carries a client-generated id, so the phone can queue these offline and replay them safely.
 */
export const POST = apiRoute(async (req, user) => {
  const parsed = captureSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return unprocessable(firstIssue(parsed.error, "That couldn't be saved."));
  const c = parsed.data;
  const result = await db.withUser(user.id, async (tx) => {
    const { today } = await userContext(tx);
    switch (c.kind) {
      case "person":
        return createPerson(tx, user.id, c.data, today);
      case "touch":
        return logTouch(tx, user.id, c.data);
      case "promise":
        return addPromise(tx, user.id, c.data);
      case "promise_done":
        await setPromiseDone(tx, c.data.id, c.data.done);
        return { ok: true as const, data: { id: c.data.id } };
      case "promise_update":
        await addPromiseUpdate(tx, c.data, today);
        return { ok: true as const, data: { id: c.data.id } };
      case "keep_in_touch":
        return setKeepInTouch(tx, c.data);
      case "goal_link": {
        const r = await linkPeople(tx, user.id, c.data.goalId, [c.data.personId]);
        return r.ok ? { ok: true as const, data: { id: c.data.personId } } : r;
      }
    }
  });
  if (!result.ok) return unprocessable(result.message, result.field);
  // Someone new, added by hand: research them now (a replayed offline capture isn't new).
  if (c.kind === "person" && result.data && "created" in result.data && result.data.created) await autoResearch(user.id, c.data.id, c.data.membership.spaceId);
  return NextResponse.json({ ok: true, id: result.data.id });
});
