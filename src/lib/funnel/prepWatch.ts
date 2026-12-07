import type { VslEvent } from '@/components/vsl/VslPlayer';

/*
 * /prep tells Agency Brain which fit-call videos a booked person watched, and why they booked
 * (Justin's Dec 7 video: watch the intro, then the coaching or the Agency Brain video). The
 * reminder emails and texts link to /prep?p=<token>, one token per booking; without a token
 * nothing is sent. Agency Brain's crm-prep-watch function ignores tokens it never made. Shown on
 * Agency Brain's Today page, "Upcoming fit calls".
 */

export const PREP_WATCH_URL = 'https://wjqyccbytctqwceuhzhk.supabase.co/functions/v1/crm-prep-watch';

export type PrepVideo = 'intro' | 'coaching' | 'agency_brain';
export type BookingReason = 'coaching' | 'agency_brain' | 'both';

/** Which Agency Brain video name each /prep player reports as. */
export const PREP_PLAYER_VIDEOS: Record<string, PrepVideo> = {
  'prep-intro': 'intro',
  'prep-coaching': 'coaching',
  'prep-agency-brain': 'agency_brain',
};

const TOKEN = /^[a-f0-9]{32}$/;
const STORE = 'sp_prep_token';

/** The booking's token from ?p=, kept for the visit so it survives the #video jumps. */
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

export function reportBookingReason(token: string | null, reason: BookingReason) {
  if (token) send({ token, reason });
}
