import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
for (const width of [375, 1280]) {
  test('market dashboard ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    let loads = 0;
    await page.route('**/api/spot', (r) =>
      r.fulfill({ json: { XAG: { price: 31, updatedAt: new Date().toISOString() } } })
    );
    await page.route('**/api/history', (r) => {
      loads++;
      return r.fulfill({
        json: Array.from({ length: 366 }, (_, i) => ({
          date: new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10),
          silver: 30 + Math.sin(i / 2) + i / 30,
        })),
      });
    });
    await page.goto('/');
    await expect(page.locator('.leadprice strong')).toHaveText('$31.00');
    await expect(page.locator('.leadprice time')).toBeInViewport();
    await expect(page.locator('.bench .ticker')).toContainText('Quote unavailable');
    await expect(page.locator('header .join')).toBeInViewport();
    const chart = page.getByRole('slider');
    await expect(chart).toBeInViewport({ ratio: 1 });
    if (width > 900) await expect(page.locator('.question')).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: 'test-results/desk-' + width + '.png' });
    for (const [name, n] of [
      ['7D', '7'],
      ['1Y', '365'],
      ['30D', '30'],
    ]) {
      await page.getByRole('button', { name }).click();
      await expect(chart).toHaveAttribute('aria-valuemax', n);
    }
    await chart.press('Home');
    await expect(chart).toHaveAttribute('aria-valuenow', '0');
    expect(loads).toBe(1);
    await expect(page.locator('.chartfoot a').last()).toHaveAttribute(
      'href',
      '/analytics/silver/30d'
    );
  });
}
test('independent history outage', async ({ page }) => {
  await page.route('**/api/history', (r) => r.fulfill({ status: 503, json: [] }));
  await page.route('**/api/spot', (r) =>
    r.fulfill({ json: { XAG: { price: 32, updatedAt: new Date().toISOString() } } })
  );
  await page.goto('/');
  await expect(page.getByText(/Daily prices unavailable/)).toBeVisible();
  await expect(page.locator('.leadprice strong')).toHaveText('$32.00');
  await expect(page.locator('main .join')).toBeVisible();
  await page.locator('.pricing summary').click();
  await expect(page.locator('.pricing dt')).toHaveCount(4);
});
test('frozen comparison, refresh, swap and offline worksheet', async ({ page, context }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  let price = 30;
  await page.route('**/api/spot', (r) =>
    r.fulfill({ json: { XAG: { price, updatedAt: new Date().toISOString() } } })
  );
  await page.goto('/tools/premium');
  const spot = page.getByLabel(/Silver spot/);
  await expect(spot).toHaveValue('30');
  async function fill(index: number, values: string[]) {
    const fields = page.locator('fieldset').nth(index).locator('input');
    for (const [i, value] of values.entries()) await fields.nth(i).fill(value);
  }
  const rounds = ['10', '1', '32', '15'],
    bar = ['1', '10', '330', ''];
  await fill(0, rounds);
  await fill(1, bar);
  await expect(page.locator('.verdict')).toContainText('Offer B costs $0.50');
  await expect(page.locator('.verdict')).toContainText('$5.00');
  price = 31;
  await expect(spot).toHaveValue('30');
  await page.getByText('Refresh spot').click();
  await expect(spot).toHaveValue('31');
  await expect(page.locator('.verdict')).toContainText('$5.00');
  const pending = page.waitForEvent('download');
  await page.getByText(/Download blank/).click();
  const download = await pending;
  const file = test.info().outputPath('worksheet.html');
  await download.saveAs(file);
  await context.setOffline(true);
  await spot.fill('30');
  await fill(0, bar);
  await fill(1, rounds);
  await expect(page.locator('.verdict')).toContainText('Offer A costs $0.50');
  await expect(page.locator('fieldset').last()).toContainText('11.67%');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.goto(pathToFileURL(file).href);
  for (const [i, v] of ['2', '70', '30', '8', '250', '30'].entries())
    await page.locator('input[type=number]').nth(i).fill(v);
  await expect(page.locator('output')).toContainText('$32.00 per ounce');
  await expect(page.locator('output')).toContainText('Total premium $20.00');
});

test('dashboard and comparison events expose no purchase inputs', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('**/_vercel/insights/**', (r) => r.abort());
  await page.addInitScript(() => {
    Object.assign(window, {
      va: (kind: string, payload: { name: string; data?: unknown }) => {
        if (kind === 'event') console.info('measurement ' + JSON.stringify(payload));
      },
    });
  });
  const events: string[] = [];
  page.on('console', (msg) => {
    if (msg.text().startsWith('measurement ')) events.push(msg.text().slice(12));
  });
  await page.goto('/');
  await page.locator('.chartfoot a').last().click();
  await expect.poll(() => events.length).toBe(1);
  expect(JSON.parse(events[0])).toMatchObject({ name: 'Full chart opened', data: { days: 30 } });
  await page.route('**/api/spot', (r) => r.fulfill({ status: 503, json: {} }));
  await page.goto('/tools/premium');
  await page.getByLabel(/Silver spot/).fill('30');
  const prices = page.getByLabel(/Price per item/);
  await prices.first().fill('42.23');
  await prices.last().fill('32.21');
  await prices.last().fill('33.77');
  await expect(page.locator('.verdict')).toContainText('$8.46');
  expect(events.map((e) => JSON.parse(e).name)).toEqual(['Full chart opened', 'Offers compared']);
  expect(JSON.parse(events[1]).data ?? {}).toEqual({});
  expect(new URL(page.url()).search).toBe('');
});

for (const width of [375, 1280])
  test('delayed market feeds keep chart links stable at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    let release!: () => void;
    const wait = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route('**/api/history', async (r) => {
      await wait;
      return r.fulfill({
        json: [
          { date: '2026-12-01', silver: 40 },
          { date: '2026-12-30', silver: 42 },
        ],
      });
    });
    await page.route('**/api/spot', async (r) => {
      await wait;
      const updatedAt = new Date().toISOString();
      return r.fulfill({
        json: { XAG: { price: 41, updatedAt }, XAU: { price: 3600, updatedAt } },
      });
    });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const link = page.getByRole('link', { name: /Full chart/ });
    const before = await link.boundingBox();
    release();
    await expect(page.getByRole('slider')).toBeVisible();
    await expect(page.locator('.leadprice time')).toBeVisible();
    const after = await link.boundingBox();
    expect(Math.abs(after!.y - before!.y)).toBeLessThan(12);
  });
