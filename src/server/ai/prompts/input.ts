import { z } from "zod";
import { touchTypes } from "@/contracts/people";

export const INPUT_VERSION = "input@1";

export const inputActionKinds = ["touch", "promise", "follow_up", "keep_in_touch", "promise_done", "promise_progress", "goal_link"] as const;

/**
 * Model output for the Input screen: the people a note is about, then what to do for each.
 * Every field is always present (empty string, 0 or false for "not said"), as structured output needs.
 */
export const inputSchema = z.object({
  people: z.array(
    z.object({
      ref: z.string(),
      name: z.string(),
      description: z.string(),
      position: z.string(),
      company: z.string(),
      metAt: z.string(),
    }),
  ),
  actions: z.array(
    z.object({
      kind: z.enum(inputActionKinds),
      person: z.string(),
      touchType: z.enum(touchTypes),
      date: z.string(),
      text: z.string(),
      owner: z.enum(["me", "them"]),
      everyDays: z.number(),
      goal: z.string(),
    }),
  ),
  notHandled: z.string(),
});
export type InputModelOutput = z.infer<typeof inputSchema>;

export function inputPrompt(c: { line: string; today: string; weekday: string; known: string[]; goals: string[] }) {
  const known = c.known.length ? c.known.map((n) => `- ${n}`).join("\n") : "(none matched)";
  const goals = c.goals.length ? c.goals.map((g) => `- ${g}`).join("\n") : "(no goals yet)";
  return `I'm telling Inroads, my relationship notebook, what happened. It's often a rambling voice note. Turn it into the people it's about and what to record for each. Today is ${c.weekday} ${c.today}.

Ignore filler and asides ("blah blah", "well, I already said that", "yeah", trailing off). Never invent anything the note doesn't say.

people: one entry per person I actually talked to or about, each with a short ref ("p1", "p2").
- name: as said, keeping a surname if given. If it's one of PEOPLE I ALREADY KNOW (by first name, surname, nickname or a misspelling, since speech gets names wrong), use their name exactly as listed. Empty if I never said their name.
- description: who they are in a few words, especially when there's no name ("creative lead who made the chair").
- position and company: only if said. metAt: the event or place we met, if said ("Art X Africa").
- Several people met at the same event are separate entries with the same metAt.

actions: what to record. Each has kind and person (a ref). Fill only the fields its kind uses; leave the rest empty, 0 or "me".
- touch: we met, talked, called or messaged. touchType: coffee, call, meeting, message, email, event (met at an event) or other. date: YYYY-MM-DD (today if not said). text: one or two plain sentences of what we discussed, without filler.
- promise: something still to do. owner "me" when I owe it, "them" when they owe me. text: short imperative ("Send the deck"). date: due date or empty.
- follow_up: I want to follow up or check in on a date. date: YYYY-MM-DD.
- keep_in_touch: how often I want to stay in touch with them ("every 2 weeks" is 14, "monthly" is 30). everyDays: the number. Also use it for "remind me to stay in contact" with no period: 30.
- promise_done: I did something I'd promised them ("sent Tunde the deck"). text: what was done.
- promise_progress: progress on something not done yet ("still waiting on HR"). text: the update.
- goal_link: they could help with one of my goals ("a good lead for launching my collection"). goal: copy the matching goal from MY GOALS exactly, or the words I used if none match.
Weekdays mean the next one coming for promises and follow-ups, and the last one for touches.

notHandled: if I ask for something outside this (a general question, finding people, drafting a message), say what in one short sentence. Otherwise empty.

PEOPLE I ALREADY KNOW whose names may be in the note:
${known}

MY GOALS:
${goals}

THE NOTE:
${c.line}`;
}
