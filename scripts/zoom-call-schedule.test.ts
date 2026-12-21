import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { publicMeeting, onRequest } from '../functions/api/call-schedule.ts';
import { ZOOM_CALLS, VERIFIED_OCCURRENCES, nextOccurrence, formatZoomOccurrence, parseSchedule } from '../src/lib/zoomCallSchedule.ts';

const now = new Date('2026-12-09T12:00:00Z');
const ai = {
  id: 85267887373, topic: ZOOM_CALLS.ai.topic, registration_url: ZOOM_CALLS.ai.registerUrl,
  start_url: 'PRIVATE_HOST_LINK', password: 'PRIVATE_PASSWORD',
  occurrences: [
    { status: 'deleted', start_time: '2026-12-30T19:00:00Z', duration: 45 },
    { status: 'available', start_time: '2027-02-24T19:00:00Z', duration: 45 },
    { status: 'available', start_time: '2027-01-27T19:00:00Z', duration: 45 },
    { status: 'available', start_time: '2026-11-25T19:00:00Z', duration: 45 },
  ],
};

test('December cancellation advances AI to Jan 27, with its matching registration link', () => {
  const result = publicMeeting('ai', ai, now);
  assert.equal(nextOccurrence(result.occurrences, now)?.startTime, '2027-01-27T19:00:00.000Z');
  assert.equal(result.registerUrl, ZOOM_CALLS.ai.registerUrl);
  assert.equal(result.meetingId, '85267887373');
  assert.equal(result.occurrences.length, 2);
  assert.doesNotMatch(JSON.stringify(result), /PRIVATE|password|start_url/);
});

test('Boardroom skips only the two holiday Mondays and resumes with actual Zoom dates', () => {
  const afterSpecial = new Date('2026-12-21T20:00:00Z');
  const meeting = {
    id: 84980635452, topic: ZOOM_CALLS.boardroom.topic, registration_url: ZOOM_CALLS.boardroom.registerUrl,
    occurrences: ['2027-01-18', '2026-12-28', '2027-01-11', '2027-01-04'].map(day => ({
      status: 'available', start_time: day + 'T18:00:00Z', duration: 60,
    })),
  };
  const result = publicMeeting('boardroom', meeting, afterSpecial);
  assert.equal(result.registerUrl, ZOOM_CALLS.boardroom.registerUrl);
  assert.equal(result.meetingId, '84980635452');
  assert.equal(result.occurrences.length, 2);
  assert.equal(formatZoomOccurrence(nextOccurrence(result.occurrences, afterSpecial)!),
    'Mon, Jan 11, 2027 · 1:00 PM to 2:00 PM EST');
  assert.equal(nextOccurrence(result.occurrences, new Date('2027-01-11T19:00:00Z'))?.startTime,
    '2027-01-18T18:00:00.000Z');

  const holidays = meeting.occurrences.filter(occ => /2026-12-28|2027-01-04/.test(occ.start_time));
  assert.deepEqual(publicMeeting('boardroom', { ...meeting, occurrences: holidays }, afterSpecial).occurrences, []);
  assert.equal(publicMeeting('ai', { ...ai, occurrences: holidays }, afterSpecial).occurrences.length, 2);
});

test('fails closed for the wrong meeting, wrong topic, unsafe link or invalid dates', () => {
  for (const change of [
    { id: 84980635452 }, { topic: 'STANDARD x AI WEEKLY' },
    { registration_url: ZOOM_CALLS.ai.registerUrl.replace('zoom.us', 'zoom.us.evil.test') },
    { occurrences: [{ status: 'available', start_time: 'invalid', duration: 45 }] },
    { occurrences: [{ status: 'available', start_time: '2027-01-27T19:00:00Z', duration: -45 }] },
  ]) assert.throws(() => publicMeeting('ai', { ...ai, ...change }, now));
});

test('fresh Zoom data with no active occurrences never falls back to a calculated date', () => {
  const result = publicMeeting('ai', { ...ai, occurrences: [{ status: 'deleted', start_time: '2027-01-27T19:00:00Z', duration: 45 }] }, now);
  assert.deepEqual(result.occurrences, []);
  assert.equal(nextOccurrence(result.occurrences, now), undefined);
});

test('verified snapshot is bounded and formats Eastern time through daylight saving', () => {
  const occ = nextOccurrence(VERIFIED_OCCURRENCES.ai, now)!;
  assert.equal(formatZoomOccurrence(occ), 'Wed, Jan 27, 2027 · 2:00 PM to 2:45 PM EST');
  assert.equal(nextOccurrence(VERIFIED_OCCURRENCES.ai, new Date('2027-01-27T19:45:00Z')), undefined);
  assert.match(formatZoomOccurrence({startTime:'2027-03-24T18:00:00Z',endTime:'2027-03-24T18:45:00Z'}), /2:00 PM to 2:45 PM EDT/);
});

test('response validation ties every date list to one distinct, approved meeting ID', () => {
  const calls = Object.entries(ZOOM_CALLS).map(([id, value]) => ({ id, meetingId: value.meetingId, registerUrl: value.registerUrl, occurrences: [] }));
  const schedule = { source: 'zoom', checkedAt: now.toISOString(), calls };
  assert.equal(parseSchedule(schedule).calls.length, 3);
  assert.throws(() => parseSchedule({ ...schedule, calls: [calls[0], calls[0], calls[2]] }));
  assert.throws(() => parseSchedule({ ...schedule, calls: calls.map(c => c.id === 'ai' ? { ...c, meetingId: '84980635452' } : c) }));
});

test('API refuses mutations and missing credentials without contacting Zoom', async () => {
  const env = {};
  const waitUntil = () => {};
  assert.equal((await onRequest({ request: new Request('https://standardplaybook.com/api/call-schedule', { method: 'POST' }), env, waitUntil })).status, 405);
  const response = await onRequest({ request: new Request('https://standardplaybook.com/api/call-schedule'), env, waitUntil });
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), { error: 'zoom_schedule_not_configured' });
});

test('API uses only GET meeting reads and returns public schedule fields', async () => {
  const originalFetch = globalThis.fetch;
  const requests: { url: string; method: string }[] = [];
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    requests.push({ url, method: init?.method || 'GET' });
    assert.equal(init?.redirect, 'manual', 'Cloudflare-compatible mode must not follow redirects');
    if (url === 'https://zoom.us/oauth/token') return Response.json({ access_token: 'TEST_TOKEN', expires_in: 3600 });
    const entry = Object.entries(ZOOM_CALLS).find(([, c]) => url.endsWith('/' + c.meetingId));
    assert.ok(entry);
    const [id, value] = entry!;
    return Response.json({ ...ai, id: value.meetingId, topic: value.topic, registration_url: value.registerUrl,
      occurrences: [{ status: 'available', start_time: '2099-01-27T19:00:00Z', duration: id === 'boardroom' ? 60 : 45 }] });
  }) as typeof fetch;
  try {
    const response = await onRequest({request: new Request('https://standardplaybook.com/api/call-schedule'), env: {
      ZOOM_ACCOUNT_ID:'TEST_ACCOUNT',ZOOM_CLIENT_ID:'TEST_CLIENT',ZOOM_CLIENT_SECRET:'TEST_SECRET',
    },waitUntil:()=>{}});
    assert.equal(response.status, 200);
    const body = await response.text();
    assert.doesNotMatch(body, /TEST_|PRIVATE|password|start_url/);
    assert.equal(parseSchedule(JSON.parse(body)).calls.length, 3);
    assert.equal(requests.filter(r => r.url.startsWith('https://api.zoom.us/')).length, 3);
    assert.ok(requests.filter(r => r.url.startsWith('https://api.zoom.us/')).every(r => r.method === 'GET'));
    assert.ok(requests.every(r => !/registrants|delete|update/.test(r.url)));
  } finally { globalThis.fetch = originalFetch; }
});

test('calls page uses verified Zoom data and never the old recurrence calculator', () => {
  const page = readFileSync(new URL('../src/pages/Calls.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(page, /getNextOccurrence|cadenceWeek|2026-08-26/);
  assert.match(page, /useZoomCallSchedule/);
  assert.match(page, /December AI call canceled/);
  assert.match(page, /href=\{registerUrl\}/);
});


test('upstream failures expose only fixed diagnostics and never the upstream body', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => Response.json({ message: 'PRIVATE_UPSTREAM_BODY', token: 'PRIVATE_TOKEN' }, { status: 403 })) as typeof fetch;
  try {
    const response = await onRequest({ request: new Request('https://standardplaybook.com/api/call-schedule'), env: {
      ZOOM_ACCOUNT_ID:'TEST_ACCOUNT', ZOOM_CLIENT_ID:'TEST_CLIENT', ZOOM_CLIENT_SECRET:'TEST_SECRET',
    }, waitUntil:()=>{} });
    assert.equal(response.status, 502);
    const body = await response.text();
    assert.match(body, /zoom_meeting_read_failed/);
    assert.match(body, /403/);
    assert.doesNotMatch(body, /PRIVATE|TEST_/);
  } finally { globalThis.fetch = originalFetch; }
});
