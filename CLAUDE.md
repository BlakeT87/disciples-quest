# Disciple's Quest

Mobile-first, gamified scripture web app. Full design: `docs/core-game-loop-and-architecture.md`.

## Rules
- **Theology content is the owner's.** Never invent theology, prayers, or insights. Placeholder text must be marked `PLACEHOLDER` and replaced from the owner's Logos library before release.
- **Anti-PBL / grace-first.** No leaderboards, no red streak resets, no guilt copy. `npm run lint:lexicon` enforces the banned-phrase list.
- **Local-first.** Only unavoidable, anonymous operational telemetry (e.g. API.Bible FUMS), disclosed in the privacy note. Never journal/prayer content, never sold, never used for targeting. No accounts in the MVP.
- Run `npm run check` before committing.

## Scripture (CSB via API.Bible) rules, from the API.Bible terms
- Hosting: owner's decision, NOT merged to literaldad.com production for now; work through Netlify PR previews only. The passage function only serves the pilot days' refs (allowlist), robots.txt disallows /disciples-quest/, and pages send noindex.
- Key stays server-side (`netlify/functions/passage.mts`, env `API_Bible_Disciples_Quest` (or `API_BIBLE_KEY`)). Never ship it to the browser.
- Never commit CSB text. Fetch at runtime; device cache must be refreshed within 30 days, stale = hidden.
- One day's passage at a time (no bulk extraction). No text-to-speech for CSB. Never modify the text.
- Show the CSB citation and the api.bible link. FUMS ping is required (anonymous; owner chose CSB + FUMS).
- Never use API.Bible text to train or prompt-tune an AI.
- Verify before any public release: CSB publisher license on the API.Bible dashboard, FUMS endpoint details.

## Canon coverage rule (owner's decision)
Cover the whole Bible across the campaign, but not every passage: selective passages, 5-8 verses a day, paced by the
design doc's Act map (§9): I Gen-Deut (days 1-60), II Josh-2 Kings + Psalms (61-150), III Prophets + Wisdom (151-210),
IV Gospels (211-285), V Acts + Epistles (286-345), VI General Epistles + Revelation (346-365).
Days 1-7 (pilot) are Gen 1:1-5, 1:26-31, 2:18-25, 3:1-7, 3:8-15, 3:17-24, 12:1-8 (Creation, Fall, Covenant),
chosen by Claude from the doc's Act I and Octalysis Onboarding phase; the owner may swap any of them.
Memoria has two modes behind `ALLOW_TEXT_EXERCISES` in `src/lib/flags.ts`: typed fill-in-the-gap rounds (round 1 key words, round 2 more, round 3 every word with first letters shown; ungraded, miss count only, skippable) plus an optional hangman extra (these transform the verse on screen) and an unaltered reveal fallback. API.Bible's content-integrity rule may forbid the transforming mode, so it is ON for the private dev build only: set the flag to false before any public launch unless API.Bible/Holman grant written permission (draft request: docs/permission-request-draft.md).
Day content lives in `src/content/days/day-NN.json`; a day shows only when `status` is `ready`.

## MVP scope (build only this)
Daily loop (Lectio, Theoria, Memoria, Oratio, Actio), Rhythm + Pilgrimage counters with Grace Days, local storage, lexicon CI gate.

## Parking lot (do NOT build without the owner's say-so)
Virtue matrix, Faith Dice, social conflict, investigation puzzles, Discipleship Circles, Supabase sync, zero-knowledge crypto, CRDT sync, mentor/author tools, liturgical live-ops, React Native shell, YouVersion API integration (CSB comes from API.Bible instead).

## Open assumptions to confirm
- Max stored Grace Days is 3 (the design doc does not specify).
