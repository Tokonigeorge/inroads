# Inroads 2 design system

The source of truth for Inroads 2's look (DECISIONS #215, Cream day from #221). Published copies: the design system and clickable prototype artifacts linked from the product map.

- `tokens.json`: colours (light only for now), type, spacing, radius, shadows, motion timing. Every text pair is checked for contrast in `src/features/v2/build-css.test.ts`.
- `components.css`: component styles and motion (shapes and stickers, buttons, move cards, receipts, bubbles, rows, input, toasts, loading, celebrate).
- `motion.md`: when and how things move.
- `prototype.html`, `product-map.html`: the clickable prototype and the full product map, as published. The prototype still shows the earlier watercolour look; the flows hold, the look is Cream day.
- After changing `tokens.json` or `components.css`, run `pnpm build:v2-css` to regenerate `src/features/v2/v2.css`.

## Brand book

Inroads 2 is a relationship app that does the work with you: it notices, prepares and drafts, and you approve. The look is **Cream day**: soft because it's flat and rounded, fun because of one script word and a small sticker, calm because there's room. Blue is used boldly but only for what you act on, plus a few **blue moments**: the top of the Brief, recaps and celebrations become a royal blue surface with white text.

## Content fundamentals

- Inroads speaks in the first person, to "you": "Two things matter today." "I drafted a note to Adaeze." Warm, specific, brief: one to three sentences per bubble.
- Name people. "Congratulate Adaeze", never "1 contact needs attention". First name after the first mention.
- Every suggestion says why, in a reason tag: "New role · 40 days since you spoke".
- Buttons are verbs that say what happens: "Send on WhatsApp", "Ask both", "Book it". Never "OK" or "Submit".
- Confirmations are past tense and specific: "Sent to Adaeze. Logged as a touch."
- Sentence case everywhere; uppercase only in `label` (mono) for section labels and the date line.
- No emoji in the interface. Lagos is home: times in your zone with theirs in brackets ("6pm (9pm Dubai)"); naira first where money appears; local names and places in examples.

## Visual foundations

**Colour.** Pages are `paper` (warm cream, never white). Cards, rows and the input are `surface` (white) with a `line` edge; your own messages and quiet fills are `surface-sunk`. Text is `ink`, secondary text `ink-muted`.
- `royal` is the blue-moment surface (the Brief's header, recaps, celebrations), with white text, `on-royal-muted` for secondary text and `royal-line` for tracks. The selected tab is royal.
- `blue` means "act on this": move cards (blue with white text and white buttons), links, the ready banner. Nothing decorative is blue.
- The one script word per screen is `tomato` on cream and white on blue. At most one small sticker per screen.
- `butter` is a soft cream-butter for faces (avatars without a photo, your own) and progress bars. No bright yellow anywhere.
- `lilac` carries why-tags; `mint` done and sent; `peach` due and overdue. Each has an `on-` colour for its text.
- The main button by day is `ink` on cream. `danger` only for delete and errors, with the word.

**Light only, for now.** There is no dark theme yet. Every colour is a token, so a dark theme (the near-black "Quiet" option is the starting point) can be added later without touching screens.

**Shapes and stickers.** Flat `blob` circles sit behind headers, cut off by the edge. Stickers (a flower, a heart, a smile) are small, bob gently and appear only where something good happened, at most one per screen. No watercolour, no gradients, no drawn scenes.

**Type.** Headlines in Bricolage Grotesque, heavy and tight: `display-xl` once per screen for the greeting, `display-l` for titles and names, `section` for section headers, `title` for cards and rows. Text in DM Sans: `body`, `small`, `tag`. The wordmark and the one script word are Shrikhand. No uppercase labels.

**Shape.** Generous rounding: `radius-lg` (24px) for cards, move cards, receipts and the banner; `radius-pill` for buttons, chips, tags, tabs and avatars.

**Elevation.** Flat. Cards on cream get a 1px `line` edge instead of a shadow; only the input and toasts float.

**Spacing and layout.** Phone gutter 18px; sections 22px apart. Brief and Input are one column (max about 640px) on desktop too; People and Events use the width. Four tabs at the bottom (Brief, People, Input, Events) under the one input; your photo at the top opens You.

**States.** Hover tints rows to `paper`. Buttons squish to 0.96. Focus is a 2px solid `blue` ring, offset 2px. Disabled is 50% with a working label ("Sending…"). Empty states are the section's icon in a `blue-soft` circle and one line from Inroads.

**Motion.** Things arrive with a gentle bounce and leave calmly; Inroads breathes while it works; stickers bob. Full rules in `motion.md`.

## Surfaces

- **Brief:** a blob, the date pill, the greeting with the name in script, Inroads' message, the ReadyBanner ("6 things need you"), then today's rows and this week's tiles.
- **All moves (on the Brief):** blue move cards with a why-tag and a ready draft; the empty state when it's clear.
- **Input:** the one input, then receipt cards for what Inroads did, each part a chip you can tap to change.
- **People, Events:** calm row lists on `surface`, search and filters, the record in a sheet or panel. Goals and settings are under You.
- **Person page:** PersonStory under a blob, actions, "What Inroads is doing" (`blue-soft`), then promises, timeline, intros, goals. Every action from today's app stays.
- **One input** floats on every screen. The forms stay one tap away.

## Iconography

Lucide icons, 1.75px stroke, 18px in buttons and 20px in navigation, in the colour of the text beside them. No emoji as icons. The wordmark is "inroads" set in Shrikhand; the Inroads mark (blue disc, cream ring) stays for Inroads' own messages.

## Accessibility

Every text pair meets 4.5:1 (checked in `build-css.test.ts`) (ratios are in each colour's note); controls and focus meet 3:1. Status never relies on colour alone: tags say why, due says "Today", strength shows a number and a word. Every motion has a reduced-motion version (120ms fade; breathing and stickers stop). Hit areas at least 40px; rows 44px.
