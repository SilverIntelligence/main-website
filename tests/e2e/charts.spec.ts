import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
test('community chart links preserve the range and export the displayed observations', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 375, height: 850 });
  const rows = Array.from({ length: 100 }, (_, i) => ({
    date: new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10),
    ratio: i + 1,
  }));
  await page.route('**/api/history', (route) => route.fulfill({ json: rows }));
  await page.goto('/community');
  await page.locator('a[href="/analytics#ratio-30"]').click();
  await expect(page.getByRole('slider')).toHaveAccessibleName('Gold / silver daily history');
  await page.getByRole('button', { name: '3M' }).click();
  await page.getByRole('button', { name: 'Copy chart link' }).click();
  await expect(page.getByText(/Link copied/)).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toBe(new URL('/analytics#ratio-90', page.url()).href);
  await page.goto('/community');
  await page.goto(link);
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuemax', '90');
  await expect(page.locator('.chart-tools a')).toHaveAttribute('href', /gold%20silver%20ratio/);
  const copy = await page.getByRole('button', { name: 'Copy chart link' }).boundingBox();
  const discuss = await page.locator('.chart-tools a').boundingBox();
  expect(discuss!.y).toBeGreaterThanOrEqual(copy!.y + copy!.height);
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download CSV/ }).click();
  const file = await pending;
  const csv = (await readFile(await file.path(), 'utf8')).split('\r\n');
  expect(csv).toHaveLength(92);
  expect(csv[0]).toBe('date,gold_to_silver_ratio,source');
  expect(csv[1]).toBe('2026-01-10,10,Frankfurter');
  expect(csv[91]).toBe('2026-04-10,100,Frankfurter');
});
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
