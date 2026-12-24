---
name: verify
description: Verify a change to the public chat worker (STANDARDAI and Stanley) in infra/marketing-advisor. Use after changing routing, knowledge, security, the inbox or the chat UI.
---

# Verify the chat worker

Read the hard limits and report format in the root `.claude/skills/verify/SKILL.md` first. This worker is separate from the website: a push to `main` runs its tests but does **not** deploy it. `npm run deploy` is Justin's call each time.

Run from `infra/marketing-advisor` with Node 22 or newer. CI uses `npm ci`; locally use bun and remove the lockfile it leaves behind:

```bash
bun install --no-save && rm -f bun.lock
bun run test
bunx wrangler@4.135.0 deploy --dry-run
```

`--dry-run` only packages the worker. Never drop that flag.

## Run it locally

The pinned tool is older than the date in `wrangler.jsonc`, so override the date for local runs only. Start this in the background:

```bash
WRANGLER_SEND_METRICS=false bunx wrangler@4.135.0 dev --compatibility-date 2026-09-25 --ip 127.0.0.1 --port 8790 --persist-to "$(mktemp -d)" --show-interactive-dev-session=false
```

| Request | Local | Live |
| --- | --- | --- |
| `GET /health` | 200, `ready:false` (no AI key locally) | 200, `ready:true` |
| `GET /nope` (control) | 404 | 404 |
| `GET /admin/conversations`, signed out | 503 | 401 |
| `POST /api/session` with `Origin: https://evil.test` | 403 | not tested, it is a write |

Live address: `https://standard-marketing-advisor.justin-15e.workers.dev`

## Rules that need their own check

- **Live Call Coach chats stay on that product.** `product-scope.test.mjs` replays the original failure. To prove it can fail, break the scope rule, watch that test go red, then restore it.
- **Knowledge changes:** run `bun run knowledge` and confirm `knowledge.generated.mjs` changed as intended.
- **A live conversation** costs money, counts against the daily cap and is kept in Justin's inbox for up to 30 days. Ask him first, and say afterward which conversation was yours.
- The chat shows only on `/` and `/start` of the real domain. On localhost, its absence is expected.
