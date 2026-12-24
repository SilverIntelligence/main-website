import { expect, test } from 'vitest';
import { observations, series } from '@/lib/history';
test('pairs only matching dates and converts ounces per dollar', () => {
  const silver = { date: '2026-01-20', base: 'USD', quote: 'XAG', rate: 1 / 32 };
  const gold = { ...silver, quote: 'XAU', rate: 1 / 2560 };
  const rows = observations(
    [
      gold,
      silver,
      { ...silver, date: '2026-01-19' },
      { ...gold, date: '2026-01-18' },
      { ...silver, date: '2026-02-01' },
      { ...gold, rate: 0 },
      { ...silver, rate: -1 },
      { ...gold, base: 'EUR', rate: 1 },
    ],
    Date.parse('2026-01-21')
  );
  expect(rows).toHaveLength(3);
  expect(rows[2]).toEqual({ date: silver.date, gold: 2560, silver: 32, ratio: 80 });
  expect(series(rows, 'ratio', 30).map((p) => p.value)).toEqual([80]);
  expect(series(rows, 'gold', 1).map((p) => p.value)).toEqual([2560]);
});
