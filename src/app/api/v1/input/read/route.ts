import { NextResponse } from "next/server";
import { inputReadSchema } from "@/contracts/input";
import { firstIssue } from "@/contracts/issues";
import { apiRoute, unprocessable } from "@/server/api";
import { readInput } from "@/server/capture/input";
import { db } from "@/server/db/client";
import { userContext } from "@/server/user-context";

/** Reads what you said on the Input screen into a plan to confirm. Saves nothing. */
export const POST = apiRoute(async (req, user) => {
  const parsed = inputReadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return unprocessable(firstIssue(parsed.error, "Say or type what happened."));
  const plan = await db.withUser(user.id, async (tx) => {
    const { today } = await userContext(tx);
    return readInput(tx, {}, user.id, { ...parsed.data, today });
  });
  return NextResponse.json({ ok: true, plan });
});
