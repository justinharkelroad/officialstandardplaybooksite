import { useEffect, useState } from 'react';
import { parseSchedule, type ZoomSchedule } from './zoomCallSchedule';

export function useZoomCallSchedule() {
  const [schedule, setSchedule] = useState<ZoomSchedule | null>(null);
  useEffect(() => {
    let active = true;
    let inFlight = false;
    const controller = new AbortController();
    const refresh = async () => {
      if (inFlight || document.visibilityState === 'hidden') return;
      inFlight = true;
      try {
        const response = await fetch('/api/call-schedule', { signal: controller.signal, cache: 'no-store' });
        if (!response.ok) return;
        const next = parseSchedule(await response.json());
        const age = Date.now() - Date.parse(next.checkedAt);
        if (active && age >= -60_000 && age <= 5 * 60_000) setSchedule(next);
      } catch { /* Keep the last verified response, with a bounded age in the UI. */ }
      finally { inFlight = false; }
    };
    void refresh();
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return schedule;
}
