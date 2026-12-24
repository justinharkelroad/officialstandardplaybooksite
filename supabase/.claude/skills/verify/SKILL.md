---
name: verify
description: Verify a change to Supabase edge functions, shared function code or database migrations in this repo. Use after changing anything under supabase/.
---

# Verify edge functions and migrations

Read the hard limits and report format in the root `.claude/skills/verify/SKILL.md` first. The hosted database and functions sit inside Lovable Cloud, so **a push to `main` does not deploy them**. Justin does that in Lovable.

Never run `supabase db push`, `db reset`, `link` or `functions deploy`.

## Function checks

```bash
deno test --allow-env --allow-read --no-lock supabase/functions
deno test --allow-env --no-lock tests/meta-capi.test.ts
node --test scripts/booking-notification.test.mjs
```

Start the local stack as in `src/app/.claude/skills/verify/SKILL.md`. It serves the functions at `http://127.0.0.1:56321/functions/v1/<name>`. Check each one you changed:

| Request | Expected |
| --- | --- |
| Made-up function name (control) | 404 |
| No sign-in, on a function with `verify_jwt = true` | 401 |
| Bad or missing fields | 4xx with a plain message |
| Signed in as the wrong role | 403 |
| A good request | The right answer, and the right row in the local database |

Public functions (`verify_jwt = false` in `supabase/config.toml`) must check the caller or every field themselves. Test that with a bad request. Never send a test request to the live functions: they save real rows, send email and call Stripe, Meta and the CRM.

## Database checks

```bash
supabase migration up --local
supabase test db --local
```

For a new rule or policy, add a test in `supabase/tests/database/`, and watch it fail without your migration.

**Known blocker, seen 2026-12-24:** `supabase migration up --local` stops with `relation "ai_install_portal_access" already exists`. `20260828102105_…` creates the same table as `20260828090910_ai_install_portal.sql`. Later migrations, including funnel tracking and eight-week purchases, are therefore missing locally. Do not edit or skip an applied migration to get past it. Report later tables as not checked.

## After Justin deploys it

- `gh` and git cannot show whether a function is live. Ask Justin for Lovable's deploy confirmation.
- A new or changed secret reaches a function only after that function is deployed again.
- Check the result read-only, through the page that uses the function.

End with a copy-paste Lovable instruction naming the function, shared files, settings and checks, then exactly: `Ready for Justin to publish in Lovable.`
