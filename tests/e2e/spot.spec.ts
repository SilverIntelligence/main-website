import { test, expect } from '@playwright/test';
test('copy spot prices and handle a partial refresh without changing manual inputs', async ({
  page,
}) => {
  let partial = false;
  await page.route('**/api/spot', (route) => {
    const updatedAt = new Date().toISOString();
    return route.fulfill({
      json: {
        XAG: { symbol: 'XAG', price: partial ? 31 : 30, updatedAt },
        XAU: partial ? undefined : { symbol: 'XAU', price: 2400, updatedAt },
      },
    });
  });
  await page.goto('/analytics');
  await page.getByRole('button', { name: /Use current prices/ }).click();
  await expect(page.locator('output')).toHaveText('80.00 : 1');
  await page.getByLabel('Gold price').fill('2700');
  partial = true;
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.locator('.quotes')).toContainText('Last quote');
  await expect(page.locator('.quotes')).toContainText('$31.00');
  await expect(page.locator('output')).toHaveText('90.00 : 1');
  await expect(page.getByRole('button', { name: /Use current prices/ })).toHaveCount(0);
});
