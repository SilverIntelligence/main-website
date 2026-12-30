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
  expect(link).toBe(new URL('/analytics/ratio/90d', page.url()).href);
  await page.goto('/community');
  await page.goto(link);
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuemax', '90');
  await expect(page.locator('.chart-tools a')).toHaveAttribute('href', /gold%20silver%20ratio/);
  const copy = await page.getByRole('button', { name: 'Copy chart link' }).boundingBox();
  const discuss = await page.locator('.chart-tools a').boundingBox();
  expect(copy!.y).toBeGreaterThanOrEqual(discuss!.y + discuss!.height);
  await expect(page.locator('.chart-tools strong')).toContainText('90 days');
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

test('shared mobile chart exposes Reddit and counts visible tools and copies', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-write']);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.route('**/_vercel/insights/**', (r) => r.abort());
  await page.addInitScript(() => {
    Object.assign(window, {
      va: (kind: string, payload: { name: string }) => {
        if (kind === 'event') console.info('metric ' + payload.name);
      },
    });
  });
  const events: string[] = [];
  page.on('console', (msg) => {
    if (msg.text().startsWith('metric ')) events.push(msg.text());
  });
  await page.route('**/api/history', (r) =>
    r.fulfill({
      json: [
        { date: '2025-01-01', ratio: 74 },
        { date: '2026-01-01', ratio: 82 },
      ],
    })
  );
  await page.goto('/analytics#ratio-365');
  const discussion = page.locator('.chart-tools a');
  await expect(discussion).toBeInViewport({ ratio: 1 });
  await expect.poll(() => events).toContain('metric Chart tools viewed');
  await page.getByText('Copy chart link').click();
  await expect.poll(() => events).toContain('metric Chart link copied');
  await discussion.evaluate((el) => el.addEventListener('click', (e) => e.preventDefault()));
  await discussion.click();
  await expect.poll(() => events).toContain('metric Chart discussion');
  expect(events.filter((x) => x === 'metric Chart tools viewed')).toHaveLength(1);
});

test('chart previews are public images and invalid ranges return 404', async ({
  page,
  request,
}) => {
  await page.goto('/analytics/gold/2y');
  await expect(page.locator('h1')).toContainText('Gold price');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /gold\/2y\/preview$/
  );
  const image = await request.get('/analytics/gold/2y/preview');
  expect(image.headers()['content-type']).toContain('image/png');
  const bytes = await image.body();
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
  expect((await request.get('/analytics/gold/8d')).status()).toBe(404);
});

test('two-year mobile axis distinguishes years and compares matching dates', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.route('**/api/history', (route) =>
    route.fulfill({
      json: [
        { date: '2024-12-25', silver: 30, gold: 2400, ratio: 80 },
        { date: '2026-12-25', silver: 30, gold: 2700, ratio: 90 },
      ],
    })
  );
  await page.goto('/analytics/ratio/2y');
  await expect(page.locator('.axis span:visible')).toHaveText(['Dec ’24', 'Dec ’25', 'Dec ’26']);
  await expect(page.locator('.chart-tools a')).toBeInViewport({ ratio: 1 });
  await page.locator('.compare summary').click();
  await expect(page.locator('.compare strong')).toHaveText(['0.00%', '+12.50%', '+12.50%']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('shared chart keeps keyboard focus and data through navigation', async ({ page }) => {
  let loads = 0;
  await page.route('**/api/history', (route) => {
    loads++;
    return route.fulfill({
      json: [
        { date: '2026-12-24', silver: 30, gold: 2400, ratio: 80 },
        { date: '2026-12-25', silver: 30, gold: 2700, ratio: 90 },
      ],
    });
  });
  await page.goto('/analytics/ratio/30d');
  await expect(page.getByRole('slider')).toBeVisible();
  const gold = page.getByRole('button', { name: 'Gold', exact: true });
  await gold.press('Enter');
  await expect(page).toHaveURL(/gold\/30d$/);
  await expect(gold).toBeFocused();
  await expect(page.locator('h1')).toContainText('Gold price');
  const week = page.getByRole('button', { name: '1W' });
  await week.press('Space');
  await expect(page).toHaveURL(/gold\/7d$/);
  await expect(week).toBeFocused();
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /gold\/7d$/);
  await expect(page.locator('.chart-tools strong')).toContainText('7 days');
  await page.goBack();
  await expect(page.getByRole('button', { name: '1M' })).toHaveAttribute('aria-pressed', 'true');
  await page.goBack();
  await expect(page.getByRole('slider')).toHaveAccessibleName('Gold / silver daily history');
  await page.goForward();
  await expect(page.getByRole('slider')).toHaveAccessibleName('Gold daily history');
  expect(loads).toBe(1);
});

test('an hourly outage keeps the last chart until retry succeeds', async ({ page }) => {
  await page.clock.install();
  let loads = 0;
  await page.route('**/api/history', (route) => {
    loads++;
    if (loads === 2) return route.fulfill({ status: 503, json: [] });
    return route.fulfill({
      json: [
        { date: '2026-01-01', silver: 29 },
        { date: '2026-01-02', silver: loads === 1 ? 30 : 31 },
      ],
    });
  });
  await page.goto('/analytics/silver/30d');
  const price = page.locator('.summary strong');
  await expect(price).toHaveText('$30.00');
  await page.clock.fastForward(3600000);
  await expect(page.getByText(/Showing the last download/)).toBeVisible();
  await expect(price).toHaveText('$30.00');
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(price).toHaveText('$31.00');
  await expect(page.getByText(/Showing the last download/)).toHaveCount(0);
  expect(loads).toBe(3);
});
