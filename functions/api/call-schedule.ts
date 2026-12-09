import { ZOOM_CALLS, isRegistrationUrl, type CallId, type ZoomCall } from '../../src/lib/zoomCallSchedule';

interface Env {
  ZOOM_ACCOUNT_ID?: string;
  ZOOM_CLIENT_ID?: string;
  ZOOM_CLIENT_SECRET?: string;
}

interface ZoomMeeting {
  id?: number | string;
  topic?: string;
  registration_url?: string;
  occurrences?: { status?: string; start_time?: string; duration?: number }[];
}

// Export only public scheduling fields. Never expose the raw Zoom response,
// start_url, host key, attendee links, registrants, or credentials.
export function publicMeeting(id: CallId, meeting: ZoomMeeting, now = new Date()): ZoomCall {
  const expected = ZOOM_CALLS[id];
  if (String(meeting.id) !== expected.meetingId || meeting.topic !== expected.topic ||
      !isRegistrationUrl(meeting.registration_url) || !Array.isArray(meeting.occurrences)) {
    throw new Error('Zoom meeting identity mismatch');
  }
  const occurrences = meeting.occurrences.filter(occ => occ.status === 'available').map(occ => {
    const start = Date.parse(occ.start_time || '');
    if (!Number.isFinite(start) || !Number.isFinite(occ.duration) || occ.duration! <= 0 || occ.duration! > 1440) {
      throw new Error('Invalid Zoom occurrence');
    }
    return { startTime: new Date(start).toISOString(), endTime: new Date(start + occ.duration! * 60_000).toISOString() };
  }).filter(occ => Date.parse(occ.endTime) > now.getTime())
    .sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime));
  return { id, meetingId: expected.meetingId, registerUrl: meeting.registration_url, occurrences };
}

let token: { value: string; expires: number } | undefined;
let tokenRequest: Promise<string> | undefined;

async function zoomToken(env: Env): Promise<string> {
  if (token && token.expires > Date.now() + 60_000) return token.value;
  if (!tokenRequest) {
    tokenRequest = (async () => {
      const response = await fetch('https://zoom.us/oauth/token', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${btoa(`${env.ZOOM_CLIENT_ID}:${env.ZOOM_CLIENT_SECRET}`)}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({ grant_type: 'account_credentials', account_id: env.ZOOM_ACCOUNT_ID! }),
        signal: AbortSignal.timeout(8000),
        redirect: 'error',
      });
      if (!response.ok) throw new Error('Zoom authentication unavailable');
      const result = await response.json() as { access_token?: string; expires_in?: number };
      if (!result.access_token || !Number.isFinite(result.expires_in)) throw new Error('Invalid Zoom authentication');
      token = { value: result.access_token, expires: Date.now() + result.expires_in! * 1000 };
      return token.value;
    })().finally(() => { tokenRequest = undefined; });
  }
  return tokenRequest;
}

function json(body: unknown, status = 200, cache = false): Response {
  return Response.json(body, { status, headers: {
    'Cache-Control': cache ? 'public, max-age=0, s-maxage=60, must-revalidate' : 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex',
  } });
}

export async function onRequest(context: {
  request: Request;
  env: Env;
  waitUntil: (promise: Promise<unknown>) => void;
}): Promise<Response> {
  if (context.request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405);
  // Caller-supplied meeting IDs and URLs are deliberately unsupported.
  if (new URL(context.request.url).search) return json({ error: 'unexpected_parameters' }, 400);
  if (!context.env.ZOOM_ACCOUNT_ID || !context.env.ZOOM_CLIENT_ID || !context.env.ZOOM_CLIENT_SECRET) {
    return json({ error: 'zoom_schedule_not_configured' }, 503);
  }
  const cache = typeof caches === 'undefined' ? undefined : (caches as unknown as { default?: Cache }).default;
  const cacheKey = new Request(new URL('/api/call-schedule', context.request.url), { method: 'GET' });
  const cached = await cache?.match(cacheKey);
  if (cached) return cached;
  try {
    const accessToken = await zoomToken(context.env);
    const now = new Date();
    const calls = await Promise.all((Object.keys(ZOOM_CALLS) as CallId[]).map(async id => {
      const response = await fetch(`https://api.zoom.us/v2/meetings/${ZOOM_CALLS[id].meetingId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(8000), redirect: 'error',
      });
      if (!response.ok) {
        if (response.status === 401) token = undefined;
        throw new Error('Zoom schedule unavailable');
      }
      return publicMeeting(id, await response.json() as ZoomMeeting, now);
    }));
    const response = json({ source: 'zoom', checkedAt: now.toISOString(), calls }, 200, true);
    if (cache) context.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch {
    // Do not log upstream responses: they can contain private Zoom account data.
    return json({ error: 'zoom_schedule_unavailable' }, 502);
  }
}
