import { test, expect } from 'vitest';
import { cost, empty } from '@/lib/premium';
test('compare delivered cost across sizes and allow discounts', () => {
  const a = cost({ ...empty, quantity: '10', price: '32', shipping: '15' }, 30)!;
  const b = cost({ ...empty, weight: '10', price: '330' }, 30)!;
  expect(a).toMatchObject({ total: 335, unit: 33.5, premium: 3.5 });
  expect(a.percent.toFixed(2)).toBe('11.67');
  expect(b).toMatchObject({ total: 330, unit: 33, percent: 10 });
  expect(cost({ ...empty, price: '27', fees: '0.25', tax: '0.75' }, 30)?.premium).toBe(-2);
});
test('reject invalid amounts', () => {
  const o = { ...empty, price: '32' };
  for (const change of [
    { weight: '0' },
    { quantity: '1.5' },
    { price: '-1' },
    { fees: '0.005' },
    { shipping: '-1' },
  ])
    expect(cost({ ...o, ...change }, 30)).toBeNull();
  expect(cost(o, 0)).toBeNull();
});
