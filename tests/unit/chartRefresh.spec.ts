import { act, renderHook } from '@testing-library/react';
import { test, expect, vi, afterEach } from 'vitest';
import { usePriceHistory } from '@/components/usePriceHistory';
import { parseChartHash } from '@/lib/charts';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
test('legacy selections default to one month and ignore unrelated anchors', () => {
  expect(parseChartHash('#ratio-365')).toEqual({ asset: 'ratio', days: 365 });
  expect(parseChartHash('#gold')).toEqual({ asset: 'gold', days: 30 });
  expect(parseChartHash('#positions')).toBeNull();
});
test('failed refresh retains prices and retry replaces the hourly timer', async () => {
  vi.useFakeTimers();
  const first = [{ date: '2026-01-01', silver: 30 }];
  const next = [...first, { date: '2026-01-02', silver: 31 }];
  const fetchHistory = vi
    .fn()
    .mockResolvedValueOnce(Response.json(first))
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json(next))
    .mockResolvedValueOnce(Response.json(next));
  vi.stubGlobal('fetch', fetchHistory);
  const { result, unmount } = renderHook(usePriceHistory);
  async function advance(ms: number) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(ms);
    });
  }
  await advance(0);
  expect(result.current.rows).toEqual(first);
  await advance(3600000);
  expect(result.current).toMatchObject({ failed: true, rows: first });
  await advance(1000);
  act(() => result.current.retry());
  await advance(0);
  expect(result.current).toMatchObject({ failed: false, rows: next });
  await advance(3600000);
  expect(fetchHistory).toHaveBeenCalledTimes(4);
  unmount();
  await advance(3600000);
  expect(fetchHistory).toHaveBeenCalledTimes(4);
});
