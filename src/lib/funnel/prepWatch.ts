import type { VslEvent } from '@/components/vsl/VslPlayer';

/*
 * The prep pages tell Agency Brain which fit-call videos a booked person watched (Justin, Dec 7:
 * watch the intro on /prep, then the coaching or the Agency Brain video, each on its own page,
 * /prep/coaching and /prep/agency-brain, with a sign-off at the end). The reminder emails and
 * texts carry ?p=<token>, one token per booking: with it, how far each video got is sent too.
 * The sign-off is sent with or without a token; Agency Brain matches it by the token or by the
 * email typed. Agency Brain's crm-prep-watch function ignores tokens it never made. Shown on
 * Agency Brain's Today page, "Upcoming fit calls".
 */

export const PREP_WATCH_URL = 'https://wjqyccbytctqwceuhzhk.supabase.co/functions/v1/crm-prep-watch';

export type PrepVideo = 'intro' | 'coaching' | 'agency_brain';
export type SignoffVideo = 'coaching' | 'agency_brain';

/** Which Agency Brain video name each /prep player reports as. */
export const PREP_PLAYER_VIDEOS: Record<string, PrepVideo> = {
  'prep-intro': 'intro',
  'prep-coaching': 'coaching',
  'prep-agency-brain': 'agency_brain',
};

const TOKEN = /^[a-f0-9]{32}$/;
const STORE = 'sp_prep_token';
const EMAIL = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i;
/** Agency Brain refuses a signature over this many characters. */
export const MAX_SIGNATURE_LENGTH = 200_000;

/** The booking's token from ?p=, kept for the visit so it survives moving between the prep pages. */
export function prepToken(search: string, stored: string | null): string | null {
  const fromUrl = new URLSearchParams(search).get('p');
  if (fromUrl && TOKEN.test(fromUrl)) return fromUrl;
  return stored && TOKEN.test(stored) ? stored : null;
}

/** What a player event means for Agency Brain: a tap to play with sound is "started" (0), then
 *  25/35/50/75/100. Muted autoplay, chapters and other players say nothing. */
export function watchFromEvent(event: VslEvent): { video: PrepVideo; percent: number } | null {
  const video = PREP_PLAYER_VIDEOS[event.videoId];
  if (!video) return null;
  if (event.name === 'vsl_unmute') return { video, percent: 0 };
  if (event.name === 'vsl_milestone' && typeof event.value === 'number' && event.value >= 0 && event.value <= 100) {
    return { video, percent: event.value };
  }
  return null;
}

export function readPrepToken(): string | null {
  if (typeof window === 'undefined') return null;
  let stored: string | null = null;
  try { stored = window.sessionStorage.getItem(STORE); } catch { /* blocked storage */ }
  const token = prepToken(window.location.search, stored);
  try { if (token) window.sessionStorage.setItem(STORE, token); } catch { /* blocked storage */ }
  return token;
}

function send(body: Record<string, unknown>) {
  try {
    // text/plain keeps it a simple request (no preflight); keepalive lets it finish as they leave.
    fetch(PREP_WATCH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Never surface tracking failures.
  }
}

export function reportPrepWatch(token: string | null, event: VslEvent) {
  const watch = token && watchFromEvent(event);
  if (watch) send({ token, ...watch });
}

export interface SignoffInput { video: SignoffVideo; watched: boolean; name: string; email: string; signature: string | null }

/** What is still missing before a sign-off can be sent, or null when it is ready. */
export function signoffProblem(input: SignoffInput): string | null {
  if (!input.name.trim()) return 'Type your name.';
  if (!EMAIL.test(input.email.trim())) return 'Type the email you booked with.';
  if (!input.signature) return 'Sign in the box with your finger or mouse.';
  if (input.signature.length > MAX_SIGNATURE_LENGTH) return 'That signature is too detailed. Clear it and sign again.';
  if (!input.watched) return 'Tick the box to say you watched the whole video.';
  return null;
}

/** The sign-off as crm-prep-watch takes it. */
export function signoffBody(token: string | null, input: SignoffInput) {
  return {
    action: 'signoff', ...(token ? { token } : {}), video: input.video, watched: input.watched,
    name: input.name.trim(), email: input.email.trim().toLowerCase(), signature: input.signature,
  };
}

/** Sends the sign-off and waits for Agency Brain to keep it. Resolves to an error message, or null. */
export async function submitPrepSignoff(token: string | null, input: SignoffInput, post: typeof fetch = fetch): Promise<string | null> {
  const problem = signoffProblem(input);
  if (problem) return problem;
  try {
    // text/plain keeps it a simple request (no preflight). No keepalive: the signature can pass
    // the 64 KB keepalive limit, and they're waiting on the answer anyway.
    const response = await post(PREP_WATCH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(signoffBody(token, input)),
    });
    const answer = await response.json().catch(() => null) as { ok?: boolean; error?: string } | null;
    if (response.ok && answer?.ok) return null;
    return answer?.error || 'Your sign-off could not be saved. Try again.';
  } catch {
    return 'Your sign-off could not be sent. Check your connection and try again.';
  }
}
