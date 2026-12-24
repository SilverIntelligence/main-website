import { expect, test } from '@playwright/test';
test('chart retry, hash selection, ranges and keyboard inspection', async ({ page }) => {
  let failed = true;
  const rows = Array.from({ length: 366 }, (_, i) => ({
    date: new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10),
    silver: 30,
    gold: 2400 + i,
    ratio: (2400 + i) / 30,
  }));
  await page.route('**/api/history', (route) =>
    route.fulfill(failed ? { status: 503, json: [] } : { json: rows })
  );
  await page.goto('/analytics#gold');
  await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  failed = false;
  await page.getByRole('button', { name: 'Retry' }).click();
  const chart = page.getByRole('slider');
  await expect(chart).toHaveAccessibleName('Gold daily history');
  await expect(chart).toHaveAttribute('aria-valuemax', '30');
  for (const [label, n] of [
    ['1W', '7'],
    ['3M', '90'],
    ['1Y', '365'],
    ['1M', '30'],
  ]) {
    await page.getByRole('button', { name: label, exact: true }).click();
    await expect(chart).toHaveAttribute('aria-valuemax', n);
  }
  await chart.press('Home');
  await expect(chart).toHaveAttribute('aria-valuenow', '0');
  await chart.press('ArrowRight');
  await expect(chart).toHaveAttribute('aria-valuenow', '1');
  await page.getByRole('button', { name: 'Gold / silver' }).click();
  await expect(page.locator('.summary strong')).toHaveText('92.17 : 1');
  await page.getByRole('button', { name: 'Silver', exact: true }).click();
  await expect(page.locator('.summary strong')).toHaveText('$30.00');
});
