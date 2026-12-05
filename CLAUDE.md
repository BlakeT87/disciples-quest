# Disciple's Quest

Mobile-first, gamified scripture web app. Full design: `docs/core-game-loop-and-architecture.md`.

## Rules
- **Theology content is the owner's.** Never invent theology, prayers, or insights. Placeholder text must be marked `PLACEHOLDER` and replaced from the owner's Logos library before release.
- **Anti-PBL / grace-first.** No leaderboards, no red streak resets, no guilt copy. `npm run lint:lexicon` enforces the banned-phrase list.
- **Local-first.** No telemetry, no accounts in the MVP.
- Run `npm run check` before committing.

## MVP scope (build only this)
Daily loop (Lectio, Theoria, Memoria, Oratio, Actio), Rhythm + Pilgrimage counters with Grace Days, local storage, lexicon CI gate.

## Parking lot (do NOT build without the owner's say-so)
Virtue matrix, Faith Dice, social conflict, investigation puzzles, Discipleship Circles, Supabase sync, zero-knowledge crypto, CRDT sync, mentor/author tools, liturgical live-ops, React Native shell, YouVersion API integration.

## Open assumptions to confirm
- Max stored Grace Days is 3 (the design doc does not specify).
