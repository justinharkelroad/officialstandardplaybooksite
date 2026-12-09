export type CallId = 'agencybrain' | 'boardroom' | 'ai';

// Verified in the host's Zoom account on 2026-12-09. Calendar event titles are
// deliberately not used to identify meetings.
export const ZOOM_CALLS = {
  agencybrain: {
    meetingId: '85696091645',
    topic: 'STANDARD x AGENCYBRAIN TRAINING',
    registerUrl: 'https://us06web.zoom.us/meeting/register/Tw3bEqWhQ5OZWfulbi0JFw',
  },
  boardroom: {
    meetingId: '84980635452',
    topic: 'WEEKLY STANDARD BOARDROOM CALL',
    registerUrl: 'https://us06web.zoom.us/meeting/register/SmhhvsDlS0y5dH_e-xAOKQ',
  },
  ai: {
    meetingId: '85267887373',
    topic: 'STANDARD x AI Monthly Call',
    registerUrl: 'https://us06web.zoom.us/meeting/register/wXNHPvTaTR6PcTImd_ZnNg',
  },
} as const;

export interface CallOccurrence {
  startTime: string;
  endTime: string;
}

export interface ZoomCall {
  id: CallId;
  meetingId: string;
  registerUrl: string;
  occurrences: CallOccurrence[];
}

export interface ZoomSchedule {
  source: 'zoom';
  checkedAt: string;
  calls: ZoomCall[];
}

export const VERIFIED_AT = '2026-12-09';
// A bounded, explicitly labeled snapshot, never a recurrence calculator.
// Once these sessions end the UI asks visitors to check Zoom; it invents no date.
export const VERIFIED_OCCURRENCES: Record<CallId, CallOccurrence[]> = {
  agencybrain: [{ startTime: '2026-12-16T19:00:00Z', endTime: '2026-12-16T19:45:00Z' }],
  boardroom: [{ startTime: '2026-12-14T18:00:00Z', endTime: '2026-12-14T19:00:00Z' }],
  ai: [{ startTime: '2027-01-27T19:00:00Z', endTime: '2027-01-27T19:45:00Z' }],
};

export function isRegistrationUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password &&
      (url.hostname === 'zoom.us' || url.hostname.endsWith('.zoom.us')) &&
      url.pathname.startsWith('/meeting/register/');
  } catch { return false; }
}

export function nextOccurrence(occurrences: CallOccurrence[], now = new Date()): CallOccurrence | undefined {
  return occurrences.filter(occ => Number.isFinite(Date.parse(occ.startTime)) &&
    Date.parse(occ.endTime) > now.getTime() && Date.parse(occ.endTime) > Date.parse(occ.startTime))
    .sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime))[0];
}

export function formatZoomOccurrence(occurrence: CallOccurrence): string {
  const date = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  }).format(new Date(occurrence.startTime));
  const time = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit',
  });
  const end = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  });
  return `${date} · ${time.format(new Date(occurrence.startTime))} to ${end.format(new Date(occurrence.endTime))}`;
}

export function parseSchedule(value: unknown): ZoomSchedule {
  if (!value || typeof value !== 'object') throw new Error('Invalid schedule');
  const data = value as ZoomSchedule;
  if (data.source !== 'zoom' || !Number.isFinite(Date.parse(data.checkedAt)) ||
      !Array.isArray(data.calls) || data.calls.length !== 3) throw new Error('Invalid schedule');
  const ids = new Set<CallId>();
  for (const call of data.calls) {
    const expected = ZOOM_CALLS[call.id];
    if (!expected || ids.has(call.id) || call.meetingId !== expected.meetingId ||
        !isRegistrationUrl(call.registerUrl) || !Array.isArray(call.occurrences) ||
        call.occurrences.some(occ => !Number.isFinite(Date.parse(occ.startTime)) ||
          !Number.isFinite(Date.parse(occ.endTime)) || Date.parse(occ.endTime) <= Date.parse(occ.startTime))) {
      throw new Error('Meeting identity or schedule mismatch');
    }
    ids.add(call.id);
  }
  return data;
}
