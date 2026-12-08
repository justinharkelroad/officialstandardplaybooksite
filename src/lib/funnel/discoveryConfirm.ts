import { PREP_WATCH_URL } from '@/lib/funnel/prepWatch';

/*
 * /prep/discovery: people who booked an Agency Brain discovery call confirm they'll be on it, and
 * answer four quick questions for Justin (Justin and Mary, 2026-12-08: "we have to have some sort
 * of acknowledgement that she's going to show up for the call"). The reminder emails and texts
 * carry the booking's ?p=<token>; Agency Brain keeps the confirm by that booking when the token is
 * real, and always by the email typed. A call nobody confirms 2 hours before it starts is canceled.
 * Shown on Agency Brain's Today page, "Upcoming discovery calls".
 */

const EMAIL = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i;

export interface DiscoveryConfirmInput {
  attending: boolean; name: string; email: string; agency_name: string; team_size: string; goal: string; notes: string;
}

/** What is still missing before the confirm can be sent, or null when it is ready. */
export function confirmProblem(input: DiscoveryConfirmInput): string | null {
  if (!input.name.trim()) return 'Type your name.';
  if (!EMAIL.test(input.email.trim())) return 'Type the email you booked with.';
  if (!input.agency_name.trim()) return 'Type your agency’s name.';
  if (!input.team_size.trim()) return 'Say how many people are on your team.';
  if (!input.goal.trim()) return 'Say what you most want Agency Brain to help with.';
  if (!input.attending) return 'Tick the box to confirm you’ll be on the call.';
  return null;
}

/** The confirm as crm-prep-watch takes it. */
export function confirmBody(token: string | null, input: DiscoveryConfirmInput) {
  return {
    action: 'confirm', ...(token ? { token } : {}), attending: input.attending,
    name: input.name.trim(), email: input.email.trim().toLowerCase(), agency_name: input.agency_name.trim(),
    team_size: input.team_size.trim(), goal: input.goal.trim(), ...(input.notes.trim() ? { notes: input.notes.trim() } : {}),
  };
}

/** Sends the confirm and waits for Agency Brain to keep it. Resolves to an error message, or null. */
export async function submitDiscoveryConfirm(token: string | null, input: DiscoveryConfirmInput, post: typeof fetch = fetch): Promise<string | null> {
  const problem = confirmProblem(input);
  if (problem) return problem;
  try {
    // text/plain keeps it a simple request (no preflight).
    const response = await post(PREP_WATCH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(confirmBody(token, input)),
    });
    const answer = await response.json().catch(() => null) as { ok?: boolean; error?: string } | null;
    if (response.ok && answer?.ok) return null;
    return answer?.error || 'Your confirmation could not be saved. Try again.';
  } catch {
    return 'Your confirmation could not be sent. Check your connection and try again.';
  }
}
