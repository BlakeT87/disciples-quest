# Disciple's Quest

A mobile-first, grace-centered scripture practice. See `CLAUDE.md` for scope and `docs/` for the design.

```bash
npm install
npm run dev     # start locally
npm run check   # lint, lexicon gate, tests, build
```

## Privacy
Journals and prayers stay on the device. Telemetry is limited to what is unavoidable to publish and run the app:
the passage fetch and the anonymous usage ping API.Bible requires (random device id, session id, request token;
no account data). Anything added later must be listed here.

## Deploy notes
Needs a host that runs `netlify/functions` with env `API_Bible_Disciples_Quest` (or `API_BIBLE_KEY`) set. For local dev: `npx netlify dev`.
