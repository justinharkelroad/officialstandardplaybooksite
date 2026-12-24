---
name: verify
description: Verify a change to the signed-in member app (/login, /app, /app/admin) or the AI Install portal, using the local backend and local test members. Use after changing src/app, sign-in, or portal pages.
---

# Verify the member app and portal

Read the hard limits, controls and report format in the root `.claude/skills/verify/SKILL.md` first. Run everything from the repo root with Node 22 on `PATH`.

## Accounts, local only

| Role | Local account | Can open `/app/admin` |
| --- | --- | --- |
| Admin | `justin@hfiagencies.com` | Yes |
| AI Install portal attendee | `justin@hfiagencies.com` (the admin account also has portal access) | Yes |
| Member, no portal access | `clienta@test.local` (also `clientb`, `clientc`, `clientd`) | No, sent back to `/app` |

These live in this Mac's local database volume, not in the repo. No password is needed: `--as` makes a sign-in from the running local stack, and refuses any address that is not on this machine. To test the login form itself, the root skill says where the local admin password is written.

## 1. Start the local backend

```bash
supabase start -x studio,imgproxy,logflare,vector,realtime,postgres-meta,supavisor,mailpit
docker exec supabase_db_puidotfmyrouxezsorlt psql -U postgres -At -c "select email, is_admin, is_active from public.members order by 1"
```

`supabase start` prints local keys, so do not paste its output anywhere. If the members are missing, stop and tell Justin. Never run `supabase db reset`. Other Supabase stacks run on this Mac, so only ever stop this one: `supabase stop --project-id puidotfmyrouxezsorlt`.

## 2. Build against it

Pass the local address in the command, not in a file, so it cannot leak into a real build. Build outside `dist`:

```bash
eval "$(supabase status -o env 2>/dev/null | grep -E '^(API_URL|PUBLISHABLE_KEY|ANON_KEY)=')"
VITE_SUPABASE_URL="$API_URL" VITE_SUPABASE_PUBLISHABLE_KEY="${PUBLISHABLE_KEY:-$ANON_KEY}" VITE_SUPABASE_PROJECT_ID=local bunx vite build --outDir "$OUT/dist-local" --emptyOutDir
```

Serve it with `vite preview`. The Cloudflare server would block the local backend through its security header. Use one port per role, each in the background:

```bash
bunx vite preview --outDir "$OUT/dist-local" --host 127.0.0.1 --port 4173 --strictPort
bunx vite preview --outDir "$OUT/dist-local" --host 127.0.0.1 --port 4174 --strictPort
```

## 3. Check both roles, with controls

```bash
C=.claude/skills/verify/scripts/check-page.ts
bun $C --base http://127.0.0.1:4173 --out "$OUT/admin" --as justin@hfiagencies.com --page "/app::Core 4" --page "/app/admin::New client"
bun $C --base http://127.0.0.1:4174 --out "$OUT/member" --as clienta@test.local --page "/app::Core 4"
bun $C --base http://127.0.0.1:4174 --out "$OUT/member" --as clienta@test.local --expect-fail --page "/app/admin::New client"
bun $C --base http://127.0.0.1:4174 --out "$OUT/signed-out" --page "/app::Member"
```

The third line is the control: a member must not reach the admin page. The last must land on `/login`. Run the two port 4174 roles one after the other, because one address holds one sign-in.

For the AI Install portal, use the same two servers. The second line is the control: a member without portal access gets a 403.

```bash
bun $C --base http://127.0.0.1:4173 --out "$OUT/portal" --as justin@hfiagencies.com --page "/aiinstall/portal::Access for"
bun $C --base http://127.0.0.1:4174 --out "$OUT/portal-denied" --as clienta@test.local --expect-fail --page "/aiinstall/portal::Access for"
```

## 4. Check that saving works

For anything that saves, do it in the browser by hand, reload, and confirm it is still there. Then read the row in the local database. Changing local test rows is fine. Repo rules to test when touched:

- Life Targets edits must be saved before Back, Continue or a quarter change.
- Reviewing Daily Proof with nothing selected must still count as reviewed.
- Quarter and month resets must touch only the signed-in member. Check that `clientb` is unchanged.
- Popups, menus and selects need a look in dark mode too.

## 5. Phone app

The iOS and Android apps ship this same code from a separate build. If your change is in `src/app`, also run:

```bash
bunx vite build --config vite.mobile.config.ts && node scripts/mobile-inspect-bundle.mjs
```

This proves the bundle is clean, not that the app works on a phone.

## Known gaps

- **Step receipts:** the portal hides this section while `portalShowsV2` is off, so its absence there is not a failure. The setting is in `supabase/functions/_shared/ai-install-cohort.ts`. The receipts table does exist locally.
- **AI Install portal:** the one local attendee has already sent a testimonial, so the page shows "Testimonial received" and not the form.
- **AI features** have no keys locally and should show a "not configured" message.
- **Live signed-in checks** need Justin to sign in, and stay read-only.
