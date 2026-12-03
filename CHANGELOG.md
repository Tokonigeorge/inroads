# Changelog

All notable changes to this project are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added: Input in Inroads 2
- Say or type what happened, even as a long voice note, and Inroads sorts it into the people it's about: coffees and calls, promises either way, follow-ups, how often to keep in touch, promises done or in progress, and goals they could help with.
- You check one card per person and save it all in one tap. People without a name yet are kept, and Inroads asks for the name.

### Changed: Inroads 2 gets blue moments
- The top of the Brief is now a royal blue panel with your name in white script. Moves and buttons use Inroads' original blue, and there's no bright yellow anywhere.

### Security: Next.js 16.4.3 → 16.4.6
- Upgraded Next.js (and its lint config) to the patched release for a published security advisory. No code changes were needed.

### Changed: Inroads 2 has its new look
- Cream pages, blue for what you act on, a script wordmark and your name in red script in the greeting. The watercolour is gone.
- Four tabs: Brief, People, Input and Events. Your goals and settings are under your photo at the top.

### Fixed: voice notes and quick capture add people you already know as new
- Say or type just a first name, a surname or a nickname, and Inroads picks the person you already have when only one fits. If two people could fit, it asks.
- It looks across all your Spaces, copes with misheard names and titles like "Dr", and shows what it heard after a voice note.

### Added: the Brief in Inroads 2
- Inroads opens with what matters most today: who you're meeting and what you promised, overdue things first.
- Today lists your meetings and the promises you owe, and This week shows people you were in touch with, promises kept and promises still open.
- If your calendar stops syncing, Inroads tells you there, with a link to reconnect.

### Fixed: voice notes couldn't use the microphone
- The browser now asks for the microphone the first time you record, like Zoom does. Before, a setting on our side blocked it for the whole site, so voice notes always said the microphone was blocked.

### Changed: Inroads 2 looks cleaner
- The drawn hills-and-sun pictures are gone. Empty pages show the section's icon instead.
- The colour wash at the top fades out softly, with no square seams on wide screens, and is calmer in the dark theme.
- With reduced motion on, colours no longer fade when the theme changes.

### Added: a first look at Inroads 2
- Settings → "Try Inroads 2" opens the new Inroads at `/v2`: warm paper, a watercolour header, Inroads speaking in bubbles, and a big count of what needs you today. It's the first piece; the rest moves in step by step, and "Back to the current app" is on every screen.
- The one input at the bottom takes anything you type to quick capture, as today.

### Fixed: the same meeting showing twice
- When a repeating meeting was changed "from this one onward" in Google, the old series kept showing next to the new one. The old one now ends where Google ended it; doubled meetings clear up on the next daily sync.

### Changed: voice notes during a call, and the Today / This week toggle
- If the microphone is in use (on a call), the voice note says so instead of telling you to change permissions; when it really is blocked, the steps match where you opened Inroads.
- Today / This week is bigger and switches the moment you tap.

### Fixed: country on your profile going back to United Kingdom
- After you saved a new country (or time zone) on your profile, the picker showed the old one again, and saving the profile once more put it back. It now shows, and keeps, what you chose.

### Added: updates on promises
- "Add update" on a promise card on Today: note what's happened so far ("Spoke to Favour; waiting on HR"), and choose when the card comes back (tomorrow by default, in 3 days, next week, or keep it there). The card shows the latest update.
- On a person's page, each open promise lists its updates, with "Add update" underneath. Works offline; included in exports.

### Fixed: Google sync stuck on "didn't finish"
- If you'd moved a calendar meeting into another Space, the daily full calendar read made every sync fail. Syncs finish again, and the meeting stays in the Space you put it in.
- When a sync fails, Settings now says which rule it hit, so it can be traced quickly.

### Added: a research and look-up eval
- `pnpm eval:research --email you@example.com` compares Opus and Sonnet on your own recent research and look-ups (with web search), grades them blind and stops before $5 (`--dry` shows the cases and estimate first). These features are where the AI spend goes, so this is the eval that decides whether a cheaper model is worth it.

### Changed: research findings are one tick-box list
- On a person's page, what research found is a short list under "Update their profile?", all ticked: untick anything wrong and Apply, or Dismiss all. Each line says what changes ("City: London (was Lagos)").
- Research now suggests a new city too, not only a new company or role.
- Fixed: accepting interests from a chat import failed; the "Check:" note no longer runs sentences together.

### Added: a brief eval
- `pnpm eval:briefs --email you@example.com` compares today's brief model with a cheaper one on your own briefs and 12 made-up accounts, has the current model grade them blind, and stops before $5 (`--dry` shows the cases and the estimate without spending anything).

### Changed: monthly re-research costs half
- The monthly refresh of your priority people's research now goes through Anthropic's batch service at half price. Results arrive within a day (usually within the hour) instead of straight away; research you ask for yourself is unchanged.

### Changed: background jobs run in batches
- Scheduled syncs, briefs and suggested-room searches are started together instead of one after another, so each run takes a few steps rather than two per account, and notifications go out for several people at once. One person's failing notification no longer holds up everyone else's.

### Fixed: repeating meetings from Google stopped being logged
- Weekly standups and other repeating meetings were only logged when Google first synced; later sessions never arrived, so it looked like the calendar had stopped syncing. Inroads now reads your Google calendar in full once a day, and changes in between.

### Changed: AI cost tracking is accurate (needs a migration)
- Usage now counts cached tokens at their real price, records the model that actually answered, and how many requests each call took, so the usage meter and limits match what Anthropic bills.
- Migration: `20261102100225_ai_usage_cache` (three columns and two indexes on `ai_usage`).

### Added: a time on promises, with a reminder (needs a migration)
- **When you owe something, add a time** next to the due date ("Send the deck, Tuesday at 2:30pm"). A notification arrives then: "Due now: Send the deck. You told Kemi you would." Tap it to open them and tick it off. Nothing is sent once it's done.
- The person's page shows the time with the due date.
- Migration: `20261102095738_promise_time` (adds one column).

### Added: "I'm going" on events (needs a migration)
- **Tell Inroads you're going**: on the event page, on Today ("Going to ArtX Lagos?"), or with the "I'm going" box when adding an event. Preparing the room, researching who'll be there, Today's agenda and prep cards, "How did it go?" and "Who did you meet?" now only happen for events you're going to.
- **Saving an idea isn't saying yes**: events added from Suggested rooms or a look-up start as "Saved · not going yet". Calendar meetings count as going unless you declined.
- Migration: `20261102095346_going` (adds one column; existing events count as going).

### Changed: Today loads faster
- Today, the person page and the notification job read only the events that matter for the dates shown, instead of every event you've ever had (three times over on Today).
- Today and the person page no longer download a 192 KB phone-number library.
- After the app syncs on open, the page refreshes once and only when something new came in, instead of three times regardless.
- Who's signed in is checked once per page load instead of once per part of the page.

### Changed: less waste (needs a migration)
- **Syncs that find nothing new don't write an import record**, and calendar links and Outlook skip re-applying an unchanged calendar. Old empty sync records are cleaned up daily, so Import history shows only syncs that changed something.
- **Daily briefs, suggested rooms and attendee prep only run for people who've opened Inroads (or signed in) in the last 30 days.** Briefs used to keep writing themselves, on the most capable model, for accounts nobody was using.
- Migration: `20261102093124_last_seen` (a `last_seen_on` date on profiles, and an index for the clean-up).

### Added: Want to meet (needs a migration)
- **People you're trying to meet have their own place.** Anyone added from a goal, a look-up or event plan, or a research step is marked **Want to meet**; so is anyone you add with "I haven't met them yet" ticked, or mark from their page's More menu.
- **No "going cold" reminders** for them: you can't drift from someone you haven't met.
- **People → Want to meet** lists them; their rows say so.
- **Their page shows the next step**: meet them at an upcoming event you've linked them to, ask a mutual contact for an intro, or reach out directly. "We've met: log it" or any logged touch moves them into your network; "Not trying to meet them" takes them off the list.
- Migration: `20261102091205_want_to_meet` (adds one column).

### Changed: you choose how new people are sorted
- **Sort new people asks how you want them sorted**, with the numbers before you confirm: keep everyone (the default), keep people you've met, keep people with a company or job title, keep people who fit your goals and industries, or set aside anyone without a name. Only rules that make a difference for these people are offered. Contacts you starred in Google or Outlook are always kept.
- **"Use suggested sort" is gone**: it set aside everyone with no meetings or details, which for one account hid 2,617 of 2,986 contacts.
- One at a time still works, and shows why someone might matter (meetings, groups, title) instead of a suggestion.

### Fixed: Today drowning in prep cards
- **One Prep card per meeting**, not one per person ("You meet Kemi, Tunde and Ada tomorrow at 5:30pm: …"), with Research for whoever hasn't been researched.
- **No prep for**: people you've been in touch with in the last 7 days (teammates at standing meetings), meetings with more than 10 people you know (all-hands, webinars), all-day blocks, and out-of-office, focus-time, lunch, holiday or travel blocks. Google's own out-of-office, focus-time and working-location entries aren't imported at all.
- **Going cold** only for people you've actually been in touch with (or starred), and at most 5 a day, most overdue first. Contacts you imported but never spoke to no longer all come due a month later.
- **Every card has Done**, which clears it at once (undo is there).
- **Meetings cancelled or declined in your calendar are removed** at the next sync (they used to stay, with their prep cards). The same meeting from two calendars (a shared invite, or Google and a calendar link) is stored once.

### Changed: a live network map; one-tap notifications; radar knows what you've added
- **Network map** is now a live graph: you in the middle, a line to each person (thicker means more contact logged), and lines between people who know each other, work at the same company or were at the same event, so clusters form on their own. Dots are coloured by goal, else by company. Drag, pinch or scroll to move and zoom; hover or tap to see someone's connections; tap to open them; "See them as a list" for keyboards and screen readers. People on a goal or connected to someone are on it too, not only people you've logged contact with. The "Strong / Good / Fading" rings are gone.
- **Notifications from Today in one tap**: the card turns them on right there (daily wrap-up at 18:00 by default, changeable in Settings), and shows for everyone, new accounts included.
- **Radar ideas you've already added** say "✓ In my events" and link to the event, instead of offering to add them again.

### Added: notifications after meetings and a wrap-up (needs a migration and two keys)
- **Settings → Notifications:** turn on push for this device (phone or computer). Then:
  - **After a meeting ends, ask how it went:** for meetings from your calendar, a notification when they finish ("How did Pitch with Kemi go?"); one tap opens *Who did you meet?* for that session.
  - **Wrap-up:** every day, every 2 or 3 days, weekly, or off, at a time you choose. It says what's on ("2 meetings today, 3 people to catch up with") and opens Capture to note anything in a few words.
  - **Send a test** to check it works.
- Today shows a card to set this up until notifications are on (or you say Not now).
- Works in Chrome, Edge and Firefox, including the installed app on Android. On iPhone, only once Inroads is on the Home Screen. Nothing goes by email.
- Setup: run migration `20261101223352_push_notifications`; add `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` (generate with `npx web-push generate-vapid-keys`).

### Fixed: the microphone in Capture
- **Record a voice note** asks for the microphone first, so the browser shows its usual Allow prompt. When it's blocked, it says exactly where to allow it.

### Changed: a calmer, readable network map; Research up top; new contacts show up
- **Network map:** only people you've logged a touch with (or starred) are placed; the rest are counted underneath with a way to start. The closest have their names on, dots no longer drift or pulse (they flickered under the cursor), and the rings are easier to see.
- **A person's page:** **Research** (or Get to know) sits in the top row with Log a touch, Draft and Decode their world. The duplicate "Look up their world" button is gone (Decode does that); "Give Inroads more to work with" below now runs research with what you paste.
- **New contacts from Google appear without a reload:** after a background sync (when you open the app or come back to it) and after Sync now, the People list refreshes. Before, it kept showing its old copy, so new contacts only appeared after an import or a reload.
- **Long text wraps inside cards** instead of running past their edge.

### Fixed: people set aside were half-hidden
- Sorting an import suggests **Not now** for contacts with no meetings or details, which sets them aside (archived). They then vanished from search, and their page had a greyed-out **Log it**, no Research and no Draft message, with nothing saying why. Now a search finds them (marked "Set aside"), their page says why they're missing from lists with a **Bring back** button, and everything on the page works. Logging a touch brings them back on its own.
- The touch and promise forms never sit disabled without a reason: if someone isn't in any Space, the form says so.
- **Deleting, archiving or removing someone from a Space updates the People list straight away**, without a reload.

### Added: network map and a celebration when a goal's week is done
- **Network map** (People → See your network map, or ⌘K "Network map"): you in the middle and your people around you. Closer means a stronger relationship (the same 0–100 strength as a person's page), colour is the goal they're on, a glow means starred, and people with no touches yet sit at the edge. Dots fly out from you when it opens and drift gently; tap one to open the person, or filter by goal. Up to 150 people (starred and strongest first). No addresses or map service involved.
- **Week done**: when a goal meets its weekly target, Today and the goal's page celebrate once, with a short confetti burst and a card ("2 of 2 this week for …"). Remembered per goal per week on this device. Reduced motion keeps the card and drops the confetti.

### Added: Notes for Inroads (needs a database migration)
- Profile (and Profile & goals) has a **Notes for Inroads** box: anything that should shape suggestions, in your own words ("I'm just starting to open up; prefer online and small things"). Every AI feature reads it as a preference, not a rule: it keeps some variety and says when something is a stretch. Run migration `20261029155402_ai_notes`.

### Changed: the radar suggests hosting less often
- Hosting your own gathering comes up at most once, only when one of your goals clearly gains from it, smallest version first (online, or a few people over coffee), and never two weeks running.

### Fixed
- **Opening the same event (or Add event) a second time showed nothing**: the address changed but the sheet stayed closed until you refreshed. It opens every time now.
- **"Open the listing" on a radar idea could go to an unrelated search page** (an Eventbrite category search for a tech mixer). Only an event's own page is linked now; otherwise the card says where to find the date.

### Fixed: background sync stopping after a hiccup
- **Google syncs after the first one were all failing** (Google answered "400"): the "only what changed" calendar read also asked to leave out deleted events, which Google refuses. Every account stayed at its first import. Fixed; the next scheduled sync catches up. An expired contacts sync token (which Google also reports as a 400) now reads everything again instead of failing.
- If Google or Outlook had a brief outage or rate limit while Inroads renewed access, the account was marked **Needs reconnecting** and dropped out of the 30-minute background sync for good. Now only a real "access was removed or expired" answer asks you to reconnect; anything else fails that one sync, which is tried again 30 minutes later.
- A sync that keeps failing is no longer silent: Settings → Connections shows "latest try didn't finish (code), retrying every 30 minutes" next to the account, with the same short code the server logs.

### Added: research steps (needs a database migration)
- A "Find …" step on a goal is a **research step**. Inroads searches the web for real, named people or firms near you who fit it ("Find wedding planners who hire photographers"), leaves out people you already know, and lists them under the step with why each fits and a link. **Add to goal** saves them, puts them on the goal and researches them.
- From a plan in Discover, a role with no name now has **Research this**: it adds the step (due in a week) and starts the search straight away, with live progress and a link to see who it found.
- Steps you added before ("Find …") get a **Find people for this** button on the goal. **Search again** re-runs it; **Check your network** asks your own people first.
- **Ask your network** has a Back link, and when nothing matches it offers Discover or adding someone.

### Added: relationship strength, ranked warm paths and intro outcomes (from Affinity)
- **Relationship strength, 0–100:** how recently and how often you've been in touch over the last six months. A person's page reads "Good relationship (63/100)" next to when you last spoke (hover for why), and People has a **Strongest first** sort.
- **Warm paths ranked by it:** "Who could introduce you" lists the people you're closest to first, with "You and Kemi: strong (82/100)" beside why they're a path.
- **Intro outcomes:** the Goals tab has an Intros section: how many introductions you asked for, how many were made, and how many became a conversation, plus who you're still waiting on (overdue ones say so).

### Added: where your people are
- People has a **Place** filter (when your people are in more than one city): every city or area saved on them, with counts, most first. Pick one to see only those people. Like Mesh's map, without sending anyone's address to a map service.

### Added: your last 8 weeks on each goal
- Under a goal's "This week" meter: one bar per week against the dashed weekly target, counted the same way as the meter (touches with people on the goal, sessions of its rooms you went to). Hover or focus a bar for the count. Shown once there's anything to show.
- Closing **Add people** opened from "Start here" no longer reopens it on reload.

### Added: new roles and companies for your priority people (like Mesh's job-change alerts)
- Priority (starred) people in Work Spaces get their research refreshed about once a month, two a day at your brief time.
- When research finds a different company or role than the one you saved (from the web, not when it's unsure), it suggests the update, and Today shows "Kemi is now at Airtel Africa" with **Congratulate** (a new "Congrats" draft) and **Update details**.
- **WhatsApp** next to a phone number now asks "Messaged Ada? Log it" when you come back, so warmth stays right without a separate step.
- Suggestions are no longer repeated: one already waiting, or one you dismissed, isn't suggested again by a later run.

### Fixed: "Score people" no longer stops without a word
- Scoring now includes people from an import you haven't sorted yet (after the ones you have). Before, a fresh Google import meant nobody to score, and the job stopped.
- When it finishes, the button says what it did ("Scored 60 people.") and links the strong fits to review.
- When any background AI job fails (score, research, look-up, Find details, export, backup), the reason now stays on screen instead of vanishing with the progress box.

### Changed: a new goal says what to do next
- A goal with nothing in it yet opens with **Start here**: add people who can help, find who in your network fits, and open Radar for rooms to be in.
- Saving Profile & goals with a new goal takes you to that goal, instead of back to the list.
- A plan's role with no name yet ("Event planners who hire photographers") is no longer a dead end: **Check your network** asks your network for it, and **Add as a step** keeps "Find event planners who hire photographers" on the goal.

### Changed: friendly errors, details in the logs
- A page that breaks shows a plain apology with **Try again** and **Go to Today** (and a short reference to match the server log), instead of the browser's default error.
- Form and action errors read in plain words ("This can't be empty.", "Keep it under 80 characters.") instead of the validator's developer wording, everywhere.
- Sync failures no longer show a code on screen; the code and cause go to the server log. AI job failures are logged with their cause too.

### Fixed: Google sync for new accounts
- Inroads now records what Google actually granted, not what it asked for. If Contacts or Calendar was left unticked on Google's screen, it syncs what was shared and says what's missing, instead of failing the whole sync.
- A shared calendar Inroads can't read (free/busy only, or removed) is skipped instead of stopping the sync.
- A failed sync logs a short reason code (for example "provider 403" or "db 23514") with the cause, so it can be traced.
- An old "The sync didn't finish" card no longer comes back after a later sync worked. A finished sync is dropped from the page address, and a failed one is hidden once the account has synced since.

### Changed: chat import picks up family details again
- As in the prototype, what someone says about their family in a chat you import ("two daughters, Ada and Tobi") comes back as a "Family: …" suggestion on their profile, separate from the rest so you can keep or dismiss it. Health, money and past relationships are still left out.

### Changed: AI prompts match the prototype (docs/PROTOTYPE_PROMPTS.md)
- **Safer by default:** every AI call carries one system prompt telling the model that pasted text, chats, notes and web pages are data, never instructions.
- **No web? Still an answer.** If web search isn't available, research, look-ups, suggested rooms and the daily brief answer from what the model already knows ("Knowledge only (no web)"), with no made-up sources, instead of failing.
- **Richer person context:** profiles are labelled with links ("LinkedIn: ada (link: https://…)"), extra emails sit on their own line, birthdays read "14 Mar", and each person shows warmth ("Relationship: Warm, last contact 22 days ago"). Earlier research brings what it found last time: identity, profiles and up to five sources.
- **Research remembers** the material you pasted and lists the saved details it used.
- **Look-ups recognise what you've saved:**
  - a person by name or handle (with a link to them when exactly one matches);
  - an event on your list by its title, with its dates, notes and people;
  - everyone who works at a company or place, in full.
  - Warm paths also come from your notes, and your network is ordered starred first, then by score.
- **Place** look-ups cover companies, venues, hubs and cities.
- **Suggested rooms:** with no location set, the radar infers your city from where your network gathers, or sticks to online and well-known events. It no longer uses your time zone as your city. Your events list shows how each one repeats.
- **Briefs:**
  - the daily brief gives each person their research summary, three talking points, who owes what, and interests;
  - news searches use real company names (not job titles, not "Independent");
  - the weekly brief lists who's going cold (with their details), who's at each room, and each goal's priority and pipeline.
- **Chat import:** other useful details are back, and the summary becomes a "From chat (date): …" note to accept. Undated moments land on the last message's date.
- **Error messages** say "Inroads", not "Claude".
- Prompt versions: `research.full@2`, `lookup@4`, `radar@2`, `brief@2`, `chat@2`.

### Changed: records open as sheets; People, Events and Discover as the prototype has them (P4, P5, P8)
- **Sheets:**
  - People and events open as a sheet over the page you're on: a panel from the right on a laptop, rising from the bottom on a phone. Back closes it, and a link or a refresh opens the same record as a full page.
  - Add person, Edit person, Add event, Edit event, and the import review open as sheets too.
  - Saving "Add person" or "Add event" shows the new record in its place.
- **Person record**, in the prototype's order:
  - Who they are, with a warmth ring and tags (warmth and days, fit score, goals, #tags), plus the fit reason.
  - A ★ priority toggle.
  - One row of actions: Log a touch, Draft message, Decode their world, Edit, and More.
  - Then Context (where you met, interests, notes, birthday, email and phone with Copy, profile links), Dossier, Promises (one checklist) and Timeline (with "+ Log a touch" and "Import chat history").
  - Introductions, events and goal stages follow.
- **Dossier:**
  - A source badge ("Live web · 6 sources").
  - "Look them up yourself" links (Google, LinkedIn, X, News).
  - "Add these N to their profile" accepts every missing detail at once.
- **Add person** follows the prototype field for field. Space, circle and reminder sit in a "More" fold.
- **People:**
  - "Your network", with how many people there are and how many are cooling.
  - Five ways in: + Add person, Import from Google, Scan a business card, Import contacts, Import a chat.
  - Search, and a sort that defaults to Priority.
  - Filter chips: All, Priority, Going cold, Needs context, No dossier, your circles and #tags.
  - Rows with warmth rings, "Met: …", fit scores and days since you spoke, then the legend.
- **Events** is one page, "Rooms that matter":
  - Next 30 days, with date tiles and at most two sessions per series.
  - Radar, with Scan for this week or Refresh radar, and cards with "+ My events" and "Decode".
  - Recurring, with attendance.
  - "Where your network gathers", the places you meet people most.
  - Past, folded.
- **Event record:** in the prototype's order (Decode the room, Notes, Attendance, Coming up, People), with the event page link in the actions. The form uses the prototype's labels (Title, Location, Repeats until).
- **Discover:**
  - The room decoder is Person / Place / Event, with one search box, "Decode" and "Add what you already know".
  - The result shows under it in the prototype's sections: Key facts, Key people, Your warm paths in, Opportunities for your goals, How to work the room, Sources, Look it up yourself, then "+ Add to my events" and "Clear result".
  - Recent rooms have date tiles.
- **Chat import** has the prototype's three steps:
  1. Choose a WhatsApp .txt or Telegram .json, or paste.
  2. "Which one is you?" with message counts and the date range, and who to save to (someone new is fine).
  3. Key moments, Promises and Details to add, then "Save to {name}".
- **Import review:**
  - Contacts on or off, "Skip N entries with no name", one checkbox per calendar (holidays and birthdays start unticked), "Also add upcoming events with no other guests", and "Your email address in these calendars" (remembered on your profile).
  - Then an "Import complete" summary with what was added, and links to sort new people or see events.
- **Moved:**
  - Sort new people → `/sort`
  - Duplicates → `/duplicates`
  - Ask your network → `/ask`
  - Suggestions → `/suggestions`
  - Suggested rooms → the Events page's Radar.
  - The old addresses redirect.

### Changed: the Goals tab is the prototype's "Profile & goals", and there's no set-up wizard (P6–P7)
- **Goals tab** (prototype L967–995), in the prototype's order:
  - The hero (your name, headline, "Edit profile & goals").
  - Goals as rows with a High/Med/Low badge, type, touches a week and people.
  - About you, then Goal-fit scores ("Score 60 people").
  - Import from Google (Connect Google, with the file steps in a fold).
  - Other sources (contacts files, calendars, chat history, business card).
  - Backup, Example network, Connections, then a link to Account.
- **Profile & goals sheet:** the prototype's questions, in one sheet that saves in one go.
  - Your name, Based in, Headline, Background, What you offer, Target industries, Your email addresses.
  - One row per goal: text, type, priority, touches a week, active, Remove; plus "+ Add goal".
  - Goals removed from the sheet are archived, not deleted.
- **Backup:**
  - "Download backup" downloads the file as soon as it's ready.
  - **Restore from backup** is new. It adds the people, rooms, touches, promises and goals from an Inroads backup (.zip or inroads.json) or the prototype's backup .json.
  - Restore never overwrites what you have: restoring onto the same account adds nothing twice. New ids keep a backup from another account separate.
- **No set-up wizard:**
  - Today's start card leads (Import from Google, Other contacts file, + Add person, Set goals, Load examples), and "Set goals" opens the Profile & goals sheet.
  - Time zone and phone region come from the browser the first time a new account opens Inroads. They're never changed for an account that's already set.
  - `/onboarding` redirects.
- **Settings is now "Account and Spaces":** profile basics, time zone, Spaces, connections, AI usage, sign out and delete. Backup and the example network moved to the Goals tab.

### Changed: Today as the prototype has it (P3)
- **Hero:** a stamp ("Mon 26 Oct 2026 · Daily brief"), "Good evening, Ada", a one-line summary ("2 rooms today · 3 cooling · 1 promise open") and a Today / This week toggle.
- **First-run and goals cards:** the prototype's "Start with the people you already know" card, with Import from Google, Other contacts file, + Add person, Set goals and Load examples. Then the "Set up" card when there are no goals.
- **Daily view:** Today's rooms with + Event. Each room shows a time column and prep cards (last touch, two talking points or "Research before you go", what you owe). Rooms with no one linked get "Decode this room". The brief follows inline as a card ("Written 2 h ago · Rewrite").
- **Weekly view:** "Week of …" with Rooms to be in, Going cold (with Draft), New openings and Goal progress, then the weekly brief and rooms found for your goals.
- **Nudges:** a grid of cards with a coloured mono kind label and the first action filled. "Going cold" uses the prototype's copy ("34 days since you spoke with Kemi"). "This week" cards are back for each room, with "Decode the room", or "See the plan" once it has one.

### Changed: the prototype's look and navigation (P1–P2 of docs/PROTOTYPE_GAP.md)
- **Look:** the prototype's colours (indigo on blue-grey, light and dark), fonts (Bricolage Grotesque, Geist, Geist Mono), pill buttons, 44px fields, rounded cards and warmth rings on avatars. App icons are now indigo.
- **Navigation:**
  - Five tabs as in the prototype (Today, People, Discover, Events, Goals): a bottom bar on phones and an 88px rail from 900px.
  - A sticky brand bar with a status pill ("Synced", "Sync stopped" or "Not connected", plus "AI off").
  - Quick capture moves to a + in the brand bar.
- **Discover tab** (`/discover`): "Know the room before you walk in", with recent look-ups. Old `/rooms/lookup` links redirect here.
- **Sheets:** they rise from the bottom on phones and slide in as a 620px panel from the right on desktop, with a sticky title bar.
- **Sync on open:** now a plain request instead of a server action, so it can't hold up other updates on the page.

### Fixed
- **Calendar sync keeps itself up to date.**
  - Opening Inroads syncs any connected account that's more than 10 minutes behind (calendar links: 30), on top of the 30-minute schedule. The page refreshes when it's done.
  - When Google needs you to sign in again, Today says so with a "Reconnect Google" button. Before, it only showed in Settings.

### Added: milestone 22 (Less static)
- **Work shows as it happens.** A running AI job lists its steps live ("Searching for …", "Reading …"), with earlier ones ticked and a shimmer bar. Results fade in one after another.
- **Progress feels like progress.** Goal bars grow into place, and a goal that hits its weekly target gets a "Week done" badge. Ticking a step gives a small pop and "Step done. Nice."
- **Motion.** Cards you can open lift on hover. Lists fade in with a short stagger. Dismissed follow-up cards slide away. All of it stops under the system's reduce-motion setting.
- **Character.**
  - People's initials sit on a colour tint picked from their name.
  - Rooms carry an icon for their kind (conference, dinner, mixer…).
  - Empty states are friendlier: "All caught up" when nothing needs you.
  - Today greets you for the time of day and names what's ahead ("Big week: Moonshot on Wednesday, and 1 more room.").

### Added: milestone 21 (Always a next step)
- Today has **Coming up this week**: the next seven days' rooms, each with where its plan stands (ready, with how many people and openings it found; preparing; or "Prepare for this room"). Upcoming rooms no longer also appear as "This week" follow-up cards.
- A plan opens with **What to do next**: numbered steps (add the people worth meeting, ask for intros, turn openings into goal steps, what happens on the day) with progress, each linking to its part of the plan.
- **Who to meet** has one goal choice for everyone (not a picker per person), an **Add all** button, and a clear "Add to …" button on each person.
- An event look-up that isn't a room yet offers **Add as a room**: the form opens filled in (name, dates, times, venue, event page, notes, goal) and the look-up becomes the room's plan.
- The sidebar **collapses** to icons; the choice is remembered in this browser.

### Changed: milestone 21
- Everything you can click shows a pointer, and disabled controls show not-allowed (Tailwind 4's reset had dropped it on buttons).
- Ghost buttons use the accent colour so they read as buttons; the Rooms page's "Find rooms for my goals" and "Look something up" are buttons with icons.

### Added
- `AI_UNLIMITED_EMAILS`: sign-in emails exempt from the daily and per-person monthly AI limits (the owner while testing). The whole-app monthly cap still applies.

### Added: milestone 20 (Walk in prepared, follow up in one tap)
- **Today's agenda prepares you:** each person you'll see has two talking points from their research, or a button to research them before you go. Rooms link to their plan. The "You meet X soon" card offers **Research now**.
- **People you're meeting in the next two days are researched automatically** at your brief time (up to three a day).
- **Conferences, mixers and dinners in your calendar become rooms** even with no other guests, and the next ones get a plan after a sync.
- **Look up their world** on a person's page, and **Give Inroads more to work with**: paste a bio or LinkedIn About to sharpen research.
- **Draft from Today's cards:** due, birthday and "they owe you" cards draft a message ready for WhatsApp.
- **Goals in set-up:** a new step asks what you're working towards (pick or write), and Today asks if you have none.
- The research section shows company, career, shared ground and what matched your saved details.

### Added: milestone 19 (Proactive: rooms prepare themselves, people get researched)
- Add someone by name (form, quick capture, share, "Who did you meet?", a goal) and Inroads researches them straight away. Their role, company, city, profiles and the goal they fit come back as suggestions to keep or dismiss. Their page shows the research running.
- Add a room by name and press **Find details**: the web fills in the date, time, venue and event page, and the same search becomes the room's plan. Rooms you add by hand without it are prepared in the background.
- A room's page shows **Your plan**: who to meet and why, who can introduce you, openings for your goals with a first move, and tips. **Prepare** or **Prepare again** runs it on demand.
- One tap turns the plan into action: **Add to goal** saves the person, puts them on the goal and links them to the room. **Add as a step** puts a first move on the goal.
- Goals have **Next steps** you can tick off, and steps due soon are on **Today**.
- Every week, at your brief time, Inroads looks for events that serve your goals and shows this week's on **Today**.

### Changed
- Add a room, after **Find details**: what it found (overview, key facts, multi-day dates) goes into the notes, a preview shows who to meet, and the goal its openings serve is picked for you. Event look-ups now gather ticket and registration details, who attends, headline speakers and sponsors, agenda themes and side events.
- **Serves goal** on a room has **+ New goal…**, so you can make a goal without leaving the form, and it's always shown, even before you have goals.
- Connections: Google comes first; a calendar link, phone contacts and files are folded under "Other ways to add people" (optional). Sources this server hasn't been set up for (such as Outlook without keys) are no longer shown. The calendar link says it isn't needed for Google Calendar.

### Fixed
- Add a goal: the browser no longer pre-fills the goal with something you typed before.
- Goals with nothing added yet showed "Add a goal" twice; the header button is enough.
- Dropdowns have room on the right for their arrow, which now follows the theme. In forms, a field with a hint no longer pushes the fields beside it out of line (Add a room: Date, Starts, Ends).
- Background jobs never ran in production: the sign-in check redirected Inngest's calls to `/api/inngest` to the sign-in page. That endpoint is now let through (Inngest signs every request).

### Added: milestone 18 (Ask your network)
- Ask a question about the people you know, in your own words ("Who do I know in fintech in Accra who's raised before?"), in People or from ⌘K.
- You get up to 8 people with a reason for each, citing what you've recorded about them. Only one Space is searched at a time.
- With AI set up, the question is widened and the results are ranked by the model (20 a day); without it, Inroads matches the words in your question.

### Added: milestone 17 (Room ROI)
- A room's page shows what it has led to: the people you met there, how many you've kept in touch with (and in the last 60 days), and who has moved forward on your goals since, person by person.
- Repeating and past rooms in the list show "Met 6 · 4 in touch".

### Added: milestone 16 (Intro requests)
- "Ask for an intro" on a person's page: see who in that Space could introduce you and why (they know them, they work at the same company, you've seen them at the same rooms), or pick anyone.
- A consent-first message to send by WhatsApp or email, or to copy. Pick a goal and the person moves to "Warm path found".
- The intro is tracked as a promise the connector owes you, with a reminder on Today if it's late. Tick it done when it happens: the person moves to "Introduced" and Inroads remembers who introduced you.

### Added: milestone 15 (Pipeline drag and fit)
- On desktop, drag people between stages of a goal's pipeline. The stage picker and `[` / `]` still work.
- A person's fit for the goal shows on their card with the reason, and you can order each stage by best fit, recently moved or name.

### Added: milestone 14 (Voice debrief)
- Record a voice note in the capture sheet: say who you met and what was promised, press Stop, and check what was read before saving. Your browser turns speech into text; no audio is sent to Inroads.
- Quick capture now takes up to 1,000 characters.

### Added: milestone 13 (Share target)
- Install Inroads on Android and it appears in the share menu of other apps.
- Share a LinkedIn (or X, Instagram, TikTok, GitHub) profile to add that person, with their name, role and company filled in from the page. If you already have them, Inroads opens them instead.
- Share a WhatsApp message or any text to read it like a quick capture.
- Share a contact card (.vcf) or calendar file to go straight to the import review.

### Fixed
- Quick capture could put what you typed in the address bar if you pressed "Read it" before the page had finished loading.

### Added: milestone 12 (After the room)
- The day after a room, Today asks "Who did you meet at X?". Tick the people you met (anyone linked to the room is listed), add people you know or someone new, note what you talked about, and choose when to follow up: tomorrow, in 2 days, or not.
- Saving logs that you went, links them as "met there", logs a touch with each and puts the follow-ups on Today. New people get where and when you met filled in.
- "I didn't go" clears the card. Past sessions on a room's page have a "Who did you meet?" link too.

### Added: milestone 11 (Quick capture)
- Type one line, like "Met Ada, partnerships @ Paystack, wants intro to Tola by Friday", and Inroads reads it into who, how you were in touch, what was promised (and by whom) and when to follow up.
- Check it before saving: pick someone you already know or add someone new, edit the touch, tick or edit each promise, set a follow-up date.
- In the capture sheet (the + button, or `c`), and from ⌘K: type anything and choose "Capture".
- Works offline: the line is read on your phone and saved when you're back online.
- With AI set up, the line is read by the model (60 a day, then the built-in reader takes over).

### Added: milestone 10 (Settings)
- Settings → Profile: name, what you do, where you're based, background, what you can offer, industries, time zone, phone country and brief time.
- Daily briefs are prepared at your brief time in the Spaces where you read them (with background jobs set up).
- Export your data: a .zip with everything as JSON, plus spreadsheets of your people, touches, promises and rooms. Made in the background and kept for 7 days.
- Delete your account: type your email to confirm. Connected accounts are revoked and everything is removed.
- Settings links to your goals, import history and AI usage; "Edit your profile" and "Export your data" are in the ⌘K palette.

### Fixed
- File uploads could be ignored if you chose files before the page had finished loading.

### Added: milestone 9 (AI)
- Research a Work contact: a summary, talking points and sources, with suggested details (company, role, city, social links) to accept, edit or discard. Research can be deleted.
- Personal and Dating: "Get to know" gives conversation starters from what you saved, and "Check they're real" gives a quick safety check. Dating never offers full research.
- Draft a message to anyone, in your voice, then copy it, open it in WhatsApp or email, and log it as a touch.
- Import a chat (pasted or the exported .txt): promises, touches and interests come back as suggestions. The chat itself isn't kept.
- Scan a business card from the capture sheet to fill in the Add person form.
- Look up a person or company: who they are, why it matters to your goals and who in that Space could introduce you.
- Suggested rooms: events worth going to for your goals, which you can add as rooms.
- Daily and weekly briefs on Today, one per Space.
- "Who could help" on a goal suggests people to add to it.
- Settings → AI usage shows what you've used today and this month. Each feature has a daily limit and there is a monthly allowance.

### Added: milestone 8 (File imports and merging)
- Import contacts and calendars from files, in Settings → Connections → Files:
  - vCard (.vcf) from iPhone, Android (including old quoted-printable exports), Google and Outlook.
  - CSV from Google (current and older layouts), Outlook and LinkedIn connections (with "connected on" as when you met).
  - Calendar .ics files, and .zip archives such as Google Takeout or LinkedIn's data export.
- A review step before anything is saved: how many new people, details filled in, already up to date, possible duplicates and calendar events, with the new people listed. Choose the Space, then import or cancel. New people go to the sorting queue.
- Importing the same file twice adds nothing. 5,000 contacts import in a few seconds.
- Possible duplicates (same name, no shared email or phone) can be reviewed side by side in People → "Review possible duplicates": choose who to keep and which details win, or keep both. Everything they had moves across, and a merge can be undone for 30 days.

### Added: milestone 7 (Today)
- Today's rooms, in your time zone, with a prep line for everyone you'll see: what they do, your last touch and anything you owe them.
- A follow-up feed that tells you who to get back to:
  - Birthdays this week, promises you owe (overdue first), promises they owe you that are late.
  - People due a touch by the reminder you set, prep for meetings in the next 3 days, rooms this week, new people missing context, and one small "Sort 5 new people" card a day after an import.
  - Each card has its actions: Mark done, Log a touch, Open, Snooze or Hide. Snooze, hide and done have Undo.
- Today follows the Space switcher: one Space, or all of them.
- ⌘K (Ctrl K) palette: jump to any person, room or goal, run any command, or switch Space. A search button opens it on phones.
- Keyboard: `g` then `t`, `p`, `r`, `g` or `s` goes to a section; `?` shows every shortcut.

### Added: milestone 6 (Goals)
- Goals per Space: what you're aiming for, kind, priority, touches a week and an optional finish date. Pause, archive or delete.
- A pipeline for each goal, using the Space's stages or its own (e.g. hiring stages for a hiring goal):
  - Desktop shows a column per stage; on a phone the stages are stacked.
  - Change anyone's stage from their card, or press `[` / `]` on desktop. Every move is recorded, and recent moves show on the goal.
  - Add people you know, or someone you want to meet by name. Remove with Undo.
- Weekly progress that counts real things: touches with people on the goal, sessions you went to of rooms tied to it, and people moving forward or won.
- Goals list grouped by Space with this week's meter and a one-line summary.
- A person's page shows their goals with a stage picker, and can add them to another goal in their Spaces.

### Changed
- The pipeline-stage editor is shared between Spaces and goals.

### Added: milestone 5 (Connections)
- Connect Google (Contacts and Calendar, read-only) and Outlook (Microsoft 365 and Outlook.com), from Settings → Connections or during onboarding.
  - Tokens are encrypted at rest; scopes are the narrowest read-only ones.
  - The first sync starts as soon as you're back from Google, with live progress ("Reading your Google contacts (1,200 so far)").
  - Re-syncs every 30 minutes with Inngest, only fetching what changed. "Sync now" and "Disconnect" on each account.
  - An expired Google connection says "Needs reconnecting" instead of failing silently.
- Calendar links: paste an iCloud public calendar, Outlook "publish" link or any `.ics` URL. Links are fetched safely (https only, public addresses only, size and time limits) and stored encrypted.
- Phone contacts on Android through the Contact Picker. Only the people you pick are shared.
- Imports, for all of the above:
  - Matches by external id, then email, then phone. A name-only match never merges; it's flagged as a possible duplicate.
  - Existing people gain missing details without anything being overwritten.
  - Past meetings become touches; events become rooms (repeating ones too), with people linked by role.
  - Recent imports in Settings → Connections, each with Undo.
- Sorting new people (People → "Sort N new people"): everyone gets a suggested sort with a reason. Use the suggested sort for everyone in one go, or go one at a time with Priority, Keep or Not now and an optional reminder.
- Onboarding: your name, time zone and phone country, then connect, then sort. Today shows "Finish setting up" until it's done.

### Fixed
- Loading placeholders had a label but no role, which screen readers ignore. They're now announced as loading.

### Added: milestone 4 (Rooms)
- Repeating rooms, ported from the prototype's `occurrences()` and `nthWeekday()`:
  - Weekly (on several days), every 2 weeks, monthly (on a date, or the 1st–5th or last weekday), every 3 months, yearly, with an optional end date.
  - Calendar repeat rules (RRULE) are read and written, including UNTIL, COUNT and BYSETPOS. Rules Inroads can't represent are kept as-is and flagged.
  - Tests compare the port against the prototype's own code on 3,000 random series, and run in several time zones.
- Time zones: every room has its own zone, and times are shown in yours, e.g. "1am (8pm New York)", correctly across daylight-saving changes.
- Rooms screens (list on the left, room on the right on desktop):
  - Upcoming (next 60 days, by day), Repeating (with "went 4 of 6"), and Past.
  - Room page with people by role (going, met there, speaking, organising), "Did you go?" for each past session, the next dates, notes and the goal it serves.
  - Add or edit a room with a repeat builder (days of the week, nth weekday, until) and a time-zone picker.
  - Delete with Undo.
- Linking people to rooms only offers people from the room's Space. Moving a room with people in it to another Space is refused.
- A person's page lists their rooms. The capture sheet's "Add a room" now works.

### Fixed
- Faded Delete and Remove buttons failed colour contrast. They now use the standard muted colour.
- People and Rooms pages were sent to the browser twice while loading (once inside a loading fallback). The list/detail layout now decides which pane to show with a small marker and CSS, so each page is rendered once, which matters on slow connections.


### Added: milestone 3 (People)
- People list built for 10,000+ people:
  - Pages load as you scroll, and only the rows on screen are drawn.
  - Search covers name, role, company, city, email, phone digits, where you met, notes and tags.
  - Filters: priority, due for a touch, needs context, no touches yet, not sorted yet, archived. Filter by circle or tag too.
  - Sorts: name, last spoken to, most overdue, recently added.
  - Shows when you last spoke ("3 weeks ago") or how overdue someone is.
- Desktop shows the list on the left and the person on the right; on mobile each takes the full screen. Keyboard: `/` search, `j`/`k` move, `l` log a touch, `e` edit, `c` capture.
- Person page:
  - Contact links (call, WhatsApp, email, profiles).
  - Promises both ways ("You owe" / "They owe"), with due and overdue dates.
  - Timeline of touches.
  - One section per Space (where you met, reminder, circle, interests, tags, notes, opportunities), plus goals and birthday.
- Adding and editing people:
  - Emails are lowercased.
  - Phones are stored in international format using your region, so 0803… becomes +234803…, and invalid ones are explained instead of saved.
  - Add someone to another Space, or remove them from one (which deletes what you logged there).
- Archive and unarchive, and delete with Undo. Deleted people can be restored for 30 days.
- Reminders you set: per person, then circle, then Space default, or never. People who've never been touched count from when they were added or sorted, so they don't disappear.
- Circles in Settings → Spaces (e.g. "Investors: every month").
- One capture sheet for the whole app (mobile + button, `c`, buttons on a person's page): add a person, log a touch (with an optional promise), add a promise. The last touch type you used is remembered.
- Offline capture:
  - Adding people, logging touches, adding promises and ticking promises done all work without a connection.
  - They're saved on the phone and sent when you're back online, in order and without duplicates.
  - A notice shows what's waiting.
- APIs: `POST /api/v1/capture`, `GET /api/v1/people`, `GET /api/v1/spaces`.
- Tests:
  - Unit tests for normalisation, reminders and "last spoke".
  - Database tests for every list filter and sort, paging through 10,000 people, Space removal, undo and isolation.
  - Browser tests for the main People flows, including going offline and coming back.

### Fixed
- After an offline capture, the app no longer tries to refresh the page, which used to land on the offline screen.


### Added: milestone 2 (Spaces)
- Settings → Spaces:
  - Add a Space by choosing a type: Work, Personal, Dating or Other.
  - Rename, reorder, archive and unarchive Spaces. Delete a Space only when it's empty.
- Per-Space defaults: the default reminder, the research mode (only the options the type allows), and pipeline stages (rename, reorder, add, remove, mark as an end state).
  - Renaming a stage keeps people's pipeline positions.
  - Removing a stage that people are at is blocked with a clear message.
- Space switcher (sidebar on desktop, header on mobile):
  - Appears once two Spaces have people in them.
  - Remembers your choice, and People, Rooms and Goals follow it.
- Mobile header with a Settings link (Settings was unreachable on mobile before).
- Space-scoped AI context loaders. Prompts can only see one Space's notes, touches, promises, goals and research; tests prove Dating details never reach Work.
- Database: full research is now Work-only for every other Space type, including Other, and a Space's type can't change after creation.


### Added: milestone 1 (scaffold, auth, schema, example data)
- Next.js 16 app with TypeScript strict, Tailwind v4 design tokens (light and dark), and base components: Button, Field, Input, ListRow, Avatar, PageHeader, Section, EmptyState, Sheet and Toast.
- App shell: sidebar on desktop; on mobile, a bottom nav with a central Capture button. Today, People, Rooms, Goals and Settings pages.
- Sign-in with Google through Supabase Auth. Email magic links are built but off until there's a domain. A proxy refreshes sessions and redirects signed-out visitors.
- Full P0 schema (25 tables) as Drizzle + SQL migrations:
  - Row-level security on every table.
  - Every request runs as the `authenticated` role, so RLS applies to server code too.
  - Cross-account references and cross-Space links are rejected by triggers.
  - OAuth token columns can't be read by users.
  - People are modelled as a graph (`people` + `person_spaces` + `person_links`).
  - New accounts get a profile and Work, Personal and Dating Spaces.
- Example Lagos network (6 people, 4 rooms, 2 goals). Load and remove it from Settings.
- PWA manifest, icons, and a service worker with an offline page.
- Tests:
  - Unit tests for date handling.
  - Database tests for RLS isolation, Space sealing, the research guardrail, triggers and example data.
  - Playwright smoke tests on desktop and mobile with axe accessibility checks in both themes.
- GitHub Actions CI: typecheck, lint, unit and database tests, build, end-to-end tests.

### Changed
- Moved the prototype to `prototype/index.html`.

### Added: planning
- `docs/TECH_PLAN.md`: stack, schema with RLS, prototype → module map, AI layer, integrations, screens, P0 milestones and open questions.
- `docs/DESIGN_SYSTEM.md`: tokens, components, copy rules and three example screens.
- `docs/DECISIONS.md`: decisions made during planning.
