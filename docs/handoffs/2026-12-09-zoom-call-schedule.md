# Calls page: Zoom schedule feed

Scope: replace the website's independent weekday calculator with Zoom's active
occurrences for three explicitly verified meeting IDs. No Zoom meeting, calendar
event, registration, email setting, or registrant is changed by this integration.

## Verified mappings (December 9, 2026)

| Website card | Zoom meeting ID | Next active session (Eastern) | Registration path |
| --- | --- | --- | --- |
| AgencyBrain | 85696091645 | December 16, 2026, 2:00 to 2:45 PM | /meeting/register/Tw3bEqWhQ5OZWfulbi0JFw |
| Boardroom | 84980635452 | December 14, 2026, 1:00 to 2:00 PM | /meeting/register/SmhhvsDlS0y5dH_e-xAOKQ |
| AI Monthly | 85267887373 | January 27, 2027, 2:00 to 2:45 PM | /meeting/register/wXNHPvTaTR6PcTImd_ZnNg |

Registration URLs use https://us06web.zoom.us. These were checked in the host's
meeting Details pages. AI's December 30 occurrence is marked deleted. The separate
Google Calendar hold named AI WEEKLY is not used. A cancellation notice on the AI
card explains that December is skipped. The generic Weekly/Monthly headings avoid
asserting a recurrence rule that can disagree with a rescheduled occurrence.

## Runtime

Cloudflare Pages serves GET /api/call-schedule using its existing Functions
pipeline. It authenticates to Zoom server-to-server, reads only GET /meetings/{id}
for the three pinned IDs, validates identity/topic and registration URL, filters
occurrence status to available, and returns public scheduling fields only.
Registration URLs come from the same Zoom meeting response as the dates.
The browser refreshes every minute and on focus. Edge caching is at most 60 seconds.
Responses older than five minutes stop displaying dates. No recurrence is inferred.

Before the first successful live fetch, a clearly labeled December 9 verified
snapshot supplies the already-checked dates. Snapshot entries expire at the end
of each session; they never roll forward into a new, assumed date. Once live data
has been received, a failure cannot fall back to the build snapshot. The UI links
to Zoom when live information expires. No attendee lists or credentials are shipped
to the browser or committed with this code.

## Credential setup: human action required

Justin must use an authorized Zoom server-to-server app with the read-only
meeting:read:meeting:admin scope (or the appropriate user-scoped equivalent).
If an existing app lacks permission, review and authorize the read permission
before activating it. No meeting write or registrant permission is needed.

In Cloudflare Pages project officialstandardplaybooksite, configure production
secret bindings ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, ZOOM_CLIENT_SECRET. Keep values
in the host's secret manager; never put them in VITE_ variables, source files,
chat, logs, or this handoff. Configure preview bindings separately only if desired.
Redeploy after binding setup. No Supabase deployment or schema change is needed.

## Verification and release

Run npm run test:calls, targeted ESLint, and npm run build:pages. Verify existing
Pages Functions still build. After an authorized release from main, GET
https://standardplaybook.com/api/call-schedule must return source=zoom, a current
checkedAt, all three IDs with matching registration URLs, and AI's first available
occurrence January 27 at 19:00 UTC. A 503 with zoom_schedule_not_configured means
the live feed is not active. Never describe the snapshot as a live connection.

Check the live /calls/ page at desktop and mobile widths. The AI card must show
January 27, 2027, 2:00 to 2:45 PM EST. Follow each Register on Zoom link and confirm
its title matches its card. No live cancellation or test email should be performed.

References:
- https://developers.zoom.us/docs/api/meetings/ (Get a meeting)
- https://developers.zoom.us/docs/internal-apps/s2s-oauth/
- https://developers.cloudflare.com/pages/functions/
