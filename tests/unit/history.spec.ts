import { expect, test } from 'vitest';
import { comparison, observations, series } from '@/lib/history';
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

test('comparison uses shared endpoints and the requested calendar window', () => {
  const rows = [
    { date: '2026-01-01', gold: 90, silver: 3, ratio: 30 },
    { date: '2026-01-02', gold: 100, silver: 5, ratio: 20 },
    { date: '2026-01-08', gold: 120, silver: 5, ratio: 24 },
    { date: '2026-01-09', gold: 140 },
  ];
  expect(comparison(rows, 7)?.change('gold')).toBeCloseTo(20);
  expect(comparison(rows, 7)?.change('silver')).toBe(0);
  expect(comparison(rows, 1)).toBeUndefined();
});
