---
name: verify
description: Prove a change to standardplaybook.com works the way a visitor or member would see it, then report pass or fail with evidence. Use after any change to this repo, before saying it works, before merging, and again once it is live.
---

# Verify a change

Finish with a clear PASS or FAIL and the evidence behind it. Never report a check you did not run.

## Hard limits

- **Never publish, update, republish or deploy through Lovable**, by click, API, browser automation or another agent.
- **Never run a deploy yourself.** No `wrangler deploy`, `wrangler pages deploy`, `supabase functions deploy`, or `supabase db push`, `reset` or `link`. `wrangler pages dev` is local and fine.
- **No production deletes or data changes without Justin's approval, each time.** This includes submitting any form on the live site. Lead, booking, quiz, waitlist and READY forms save real records and send real email. Open a checkout link to read its price; never pay.
- **Opening a page is a write.** Funnel pages record a visit in production, and every page fires the Meta pixel, even from localhost. Use `check-page.ts` below, which blocks both. If you drive the browser by hand, set the same blocks first.
- **No passwords, tokens or keys** in this file, in chat, in commands or in screenshots. "Where secrets live" says where to look.

## Pick the right checks

| What changed | Use |
| --- | --- |
| Public pages, copy, share cards, redirects, headers, `functions/` | This file |
| `src/app/**`, `/login`, `/app`, `/aiinstall/portal` | This file, then `src/app/.claude/skills/verify/SKILL.md` |
| `supabase/**` | `supabase/.claude/skills/verify/SKILL.md` |
| `infra/marketing-advisor/**` (the chat) | `infra/marketing-advisor/.claude/skills/verify/SKILL.md` |

Read `src/App.tsx` first to confirm the file you changed is routed. Several old pages are not: `/` is `src/pages/funnel/Start.tsx`, while `BoldMockup.tsx` is only `/bold`.

## 1. Set up

Always bun, never npm or npx. The repo needs Node 22 (`.nvmrc`), and the default Node on this Mac may be older.

```bash
export PATH="$(ls -d "$HOME"/.nvm/versions/node/v22.* | sort -V | tail -1)/bin:$PATH"
PUPPETEER_SKIP_DOWNLOAD=true bun install --frozen-lockfile
OUT="$(mktemp -d)"; echo "$OUT"
```

Shell variables may not carry over between tool calls. Repeat the `PATH` line and write out the `OUT` path when needed.

## 2. Code checks

Run the ones that cover your change, side by side. Run the whole set once at the end.

| Covers | Command |
| --- | --- |
| Types | `bunx tsc -b --noEmit; rc=$?; rm -f tsconfig.app.tsbuildinfo tsconfig.node.tsbuildinfo; (exit $rc)` |
| Member app and portal logic | `bun run test:unit` |
| Boardroom plans | `bun run test:boardroom` |
| Funnel, Certified Standard, chat placement | `bunx tsx --tsconfig tsconfig.app.json --test src/data/certifiedStandard.test.ts src/lib/funnel/*.test.ts src/components/marketing/advisorScope.test.ts` |
| Zoom schedule | `bun run test:calls` |
| AI Install packs and guides | `bun run test:aiinstall-v2` and `bun run test:aiinstall-guides` |
| Booking email, private app gateway | `node --test scripts/booking-notification.test.mjs scripts/test-our-quarter-route.mjs` |
| Share cards (after step 3) | `node --test scripts/og-stamp.test.mjs` and `bunx tsx --tsconfig tsconfig.app.json --test src/data/boardroomSeo.test.ts` |

- Plain `tsc --noEmit` checks nothing here and always passes. Use `tsc -b`.
- `bun run lint` is already red on `main`, so lint only your files: `bunx eslint <changed files>`.

## 3. Build and serve what ships

Cloudflare Pages runs `build:pages`, so build that, not `vite build`. The dev server skips `_headers`, `_redirects`, `functions/` and share cards, so a pass there is not proof.

```bash
bun run build:pages
grep -rl "127.0.0.1:56321" dist/assets && echo "BAD BUILD: points at the local backend"
```

If that prints `BAD BUILD`, a `.env.local` in this folder leaked in. Build from a clean worktree instead.

Start the server in the background and stop it when done:

```bash
WRANGLER_SEND_METRICS=false bunx wrangler@4.135.0 pages dev dist --ip 127.0.0.1 --port 8788 --persist-to "$OUT/wrangler" --show-interactive-dev-session=false
```

Expected local differences:

- `/api/call-schedule` returns 503, because the Zoom credentials exist only in Cloudflare. `/calls` therefore fails locally; check it live.
- The chat and `/justinandcorina` appear only on the real domain.
- The redirect from `www` runs only on the live site. It is a Cloudflare dashboard rule, not a line in `_redirects`. Check it with `bash scripts/check-www-redirect.sh`; for everything else, use the address without `www`.

## 4. Prove the checks can fail

**A 200 status proves nothing here.** Made-up pages, and even made-up script files, return 200 with the homepage HTML.

First, prove the browser checker sees problems. This plants a missing text, a console error, an exception, an HTTP error, a dead request and a missing file, and passes only if all six are caught:

```bash
bun .claude/skills/verify/scripts/check-page.ts --base http://127.0.0.1:8788 --out "$OUT/shots" --self-test --page "/::Standard"
```

Then prove your own check can fail. Before the change is live, production is the known-bad case:

```bash
bun .claude/skills/verify/scripts/check-page.ts --base https://standardplaybook.com --out "$OUT/shots" --expect-fail --page "/your-page::the new text"
```

It must print `CONTROL OK`, and the reason must be the missing text rather than an unrelated error. For a new test or type, break the code on purpose, watch it go red, then restore it. If a control passes, throw that check away and write a better one.

## 5. Check it in the real browser

`check-page.ts` drives ego-browser. It scrolls the page, then reports visible text, console errors, failed requests, files that came back as HTML, sideways scroll and screenshots. Run desktop and phone together:

```bash
bun .claude/skills/verify/scripts/check-page.ts --base http://127.0.0.1:8788 --out "$OUT/shots" --page "/your-page::the new text" --absent "the old text"
bun .claude/skills/verify/scripts/check-page.ts --base http://127.0.0.1:8788 --out "$OUT/shots" --width 390 --page "/your-page::the new text"
```

- Choose text that only your change adds. A word already on the page proves nothing.
- Read every line under `problems`. A page that never loaded also reports its text as missing, so the first line is usually the cause.
- Open the screenshots and look at them. A pass on text does not mean the layout is right.
- Add one nearby page that shares the component, to catch side effects.
- For clicks, menus or players, run `ego-browser skill` and drive the page by hand. Before the first `goto`, block tracking with `page.cdp("Network.enable")`, then `page.cdp("Network.setBlockedURLs", { urls: ["*connect.facebook.net*", "*www.facebook.com/tr*", "*.supabase.co/functions/v1/*"] })`.
- For copy, price or offer changes, also check `scripts/og-routes.json`, `src/data/seoConfig.ts`, `public/llms.txt` and `public/llms-full.txt`. They are separate sources. `bun run check:og` catches conflicting prices and durations.

## 6. Check it live, after Justin's merge

A push to `main` makes Cloudflare Pages build and deploy. Confirm that the live site is your commit before judging it:

```bash
gh api repos/justinharkelroad/officialstandardplaybooksite/commits/main/check-runs --jq '.check_runs[] | [.name, .status, .conclusion] | @tsv'
curl -s https://standardplaybook.com/ | grep -oE 'assets/index-[^"]+\.js'; grep -oE 'assets/index-[^"]+\.js' dist/index.html
```

The two file names match when `dist` was built from the same commit. If only `public/`, `functions/` or share cards changed, the name stays the same, so compare the changed file or response itself. Then rerun step 5 with `--base https://standardplaybook.com`. Redirect check: `curl -sI` on the old address must show the 301 or 302 and its target.

## Accounts and sign-ins

- **This repo has no test agency and no owner or staff portal.** Its roles are member and admin, plus AI Install portal attendee and portal admin. Local test members are in the member app skill.
- **One site holds one sign-in.** `/app`, `/app/admin` and the AI Install portal share one session per address, so a second sign-in replaces the first, even in another tab. Locally, serve each role on its own port. On the live site, use a separate browser for each role.
- **No hosted test account is recorded for this repo.** If a check needs a live sign-in, ask Justin to sign in, and stay read-only. Do not type a production password.
- **AgencyBrain is a different repo** (`justinharkelroad/agencybrain`). Its test agency is Cedar Grove Demo Agency, and its accounts are listed in that repo at `docs/demo-agency/TOUR-RUNBOOK-AND-STORY-CARDS.md`. Its owner and staff portals need separate browsers, because opening a staff session signs the owner out. Do every owner check first.

## Where secrets live

| Secret | Place |
| --- | --- |
| Local admin password (local stack only) | `docs/handoffs/member-app-status-handoff.md`, section 1 |
| Edge function keys (OpenAI, Anthropic, ElevenLabs, Resend, Stripe) | Lovable Cloud, Secrets |
| Zoom credentials | Cloudflare Pages project settings |
| Chat worker key | Cloudflare Worker secrets |
| App store reviewer login | Play Console or Justin's password manager |

`.env` is committed and holds only public browser values.

## Report

```markdown
**PASS** or **FAIL**: <one sentence on what a visitor now sees>

- Commit: <sha>. Tested: <local build / live URL>. Live file matches: <yes / no / not deployed>
- Controls: <what was broken on purpose, and that it was caught>

| Check | Expected | Seen | Result |
| --- | --- | --- | --- |

Console errors: <none, or the text>. Failed requests: <none, or URL and status>.
Blocked on purpose: <tracking calls>.
Screenshots: <attach desktop and phone>
Not checked: <each gap and why>
```

One failed check makes the result FAIL. If the same problem is on `main`, say so and still list it. Send the screenshots with the report. Stop every server you started.

End with the line that fits:

- **Work that needs Lovable (edge functions, database):** give Justin a copy-paste instruction naming the function, shared files, settings and how to check it. Then end with exactly: `Ready for Justin to publish in Lovable.`
- **Website-only work:** say whether it is on `main` and whether Cloudflare finished. Do not send Justin to Lovable. Publishing the site there strips the share cards, and `AGENTS.md` forbids asking for it.
