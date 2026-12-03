import { z } from "zod";
import type { TouchType } from "./people";
import type { QuickCandidate } from "./quick-capture";

/** What you typed or said on the Input screen, and the Space a new person goes into. */
export const inputReadSchema = z.object({
  line: z.string().trim().min(2, "Say or type what happened.").max(4000, "Keep it under 4,000 characters."),
  spaceId: z.string().uuid(),
});

/** One person the note is about: who they might be, and what was said about them. */
export type InputPerson = {
  ref: string;
  /** Empty when the note never said their name. */
  name: string;
  description: string;
  position: string;
  company: string;
  metAt: string;
  candidates: QuickCandidate[];
  /** The one person you already have who clearly fits; null means choose (or someone new). */
  suggestedId: string | null;
};

export type InputAction =
  | { key: string; kind: "touch"; person: string; type: TouchType; date: string; summary: string }
  | { key: string; kind: "promise"; person: string; text: string; owner: "me" | "them"; due: string | null }
  | { key: string; kind: "follow_up"; person: string; date: string }
  | { key: string; kind: "keep_in_touch"; person: string; everyDays: number }
  /** `promiseId` is the open promise it matched for the suggested person, or null when none did. */
  | { key: string; kind: "promise_done"; person: string; text: string; promiseId: string | null; promiseText: string | null }
  | { key: string; kind: "promise_progress"; person: string; text: string; promiseId: string | null; promiseText: string | null }
  /** `goalId` is the goal it matched, or null to pick one. */
  | { key: string; kind: "goal_link"; person: string; goal: string; goalId: string | null };

export type InputPlan = {
  source: "ai" | "rules";
  people: InputPerson[];
  actions: InputAction[];
  /** What Inroads can't do from here yet, in one sentence; null when everything was handled. */
  notHandled: string | null;
  /** Your active goals, to pick from. */
  goals: { id: string; text: string }[];
};
