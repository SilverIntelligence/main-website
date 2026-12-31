'use client';
import { useEffect, useState } from 'react';
import { paired, type Snapshot } from '@/lib/spot';
export function useSpot() {
  const [snapshot, set] = useState<Snapshot>();
  const [now, tick] = useState(0);
  const [missing, mark] = useState<Snapshot>({});
  useEffect(() => {
    let disposed = false,
      busy = false;
    async function load() {
      if (document.hidden || busy) return;
      busy = true;
      let data: Snapshot = {};
      try {
        const r = await fetch('/api/spot', { signal: AbortSignal.timeout(8000) });
        if (r.ok) data = await r.json();
      } catch {
        // Retain last known prices with an explicit status.
      }
      busy = false;
      if (disposed) return;
      tick(Date.now());
      mark(data);
      set((old) => ({ XAG: data.XAG ?? old?.XAG, XAU: data.XAU ?? old?.XAU }));
    }
    function visible() {
      tick(Date.now());
      void load();
    }
    visible();
    const timer = setInterval(visible, 30000);
    document.addEventListener('visibilitychange', visible);
    return () => {
      disposed = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', visible);
    };
  }, []);
  const pair = paired(missing, now);
  const ratio = pair ? (pair.gold / pair.silver).toFixed(2) + ' : 1' : '—';
  return { snapshot, now, missing, pair, ratio };
}
