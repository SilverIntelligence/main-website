import { test, expect } from 'vitest';
import { parseQuote, paired } from '@/lib/spot';
const now = Date.now();
const silver = {
  price: 30,
  symbol: 'XAG' as const,
  updatedAt: new Date(now).toISOString(),
  currency: 'USD',
};
const gold = { ...silver, symbol: 'XAU' as const, price: 2400 };
test('reject missing timestamps, mismatched currency, wrong symbols and invalid prices', () => {
  expect(parseQuote(silver, 'XAG', now)?.price).toBe(30);
  for (const change of [
    { price: 0 },
    { price: Infinity },
    { price: null },
    { symbol: 'XAU' },
    { currency: 'EUR' },
    { updatedAt: null },
    { updatedAt: new Date(now + 60000).toISOString() },
  ])
    expect(parseQuote({ ...silver, ...change }, 'XAG', now)).toBeUndefined();
});
test('only calculate from fresh synchronized observations', () => {
  const pair = { XAG: silver, XAU: gold };
  expect(paired(pair, now)).toEqual({ silver: 30, gold: 2400 });
  expect(paired(pair, now + 121000)).toBeUndefined();
  expect(paired({ XAG: silver }, now)).toBeUndefined();
  expect(
    paired({ ...pair, XAG: { ...silver, updatedAt: new Date(now - 65000).toISOString() } }, now)
  ).toBeUndefined();
});
