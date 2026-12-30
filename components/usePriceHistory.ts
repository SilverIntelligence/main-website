'use client';
import { useEffect, useState } from 'react';
import type { Observation } from '@/lib/history';

export function usePriceHistory() {
  const [rows, setRows] = useState<Observation[]>([]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    let pending: AbortController | undefined;
    async function load() {
      const controller = new AbortController();
      pending = controller;
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const { signal } = controller;
        const response = await fetch('/api/history', { signal });
        if (!response.ok) throw new Error('History unavailable');
        const result = await response.json();
        if (!Array.isArray(result) || !result.length) throw new Error('Empty history');
        if (active) {
          setRows(result);
          setFailed(false);
        }
      } catch {
        if (active) setFailed(true);
      } finally {
        clearTimeout(timeout);
        pending = undefined;
      }
    }
    void load();
    const id = setInterval(load, 3600000);
    return () => {
      clearInterval(id);
      active = false;
      pending?.abort();
    };
  }, [attempt]);
  return { rows, failed, retry: () => setAttempt((n) => n + 1) };
}
