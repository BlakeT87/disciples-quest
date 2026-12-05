# Disciple's Quest

A mobile-first, grace-centered scripture practice. See `CLAUDE.md` for scope and `docs/` for the design.

```bash
npm install
npm run dev     # start locally
npm run check   # lint, lexicon gate, tests, build
```

## Privacy
Journals and prayers stay on the device. The only network traffic is the passage fetch and the anonymous
usage ping API.Bible requires (random device id, session id, request token; no account data).

## Deploy notes
Needs a host that runs `netlify/functions` with env `API_BIBLE_KEY` set. For local dev: `npx netlify dev`.
