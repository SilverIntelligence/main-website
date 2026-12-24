import { test, expect } from '@playwright/test';
for (const width of [375, 1280]) {
  test('join journey ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    await expect(page.locator('main .join')).toHaveAttribute(
      'href',
      'https://www.reddit.com/r/Wallstreetsilver/'
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.screenshot({ path: 'test-results/home-' + width + '.png' });
    if (width < 740) await page.getByLabel('Open menu').click();
    await page.getByRole('link', { name: 'Community', exact: true }).click();
    await expect(page.locator('main .join')).toBeVisible();
  });
}
test('published pages', async ({ page, request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)];
  expect(urls.length).toBeGreaterThan(14);
  for (const [, url] of urls) {
    expect(new URL(url).host).toBe('www.wallstreetsilver.app');
    const path = new URL(url).pathname;
    expect((await page.goto(path))?.status(), path).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    if (/^\/(docs|research|blog)\//.test(path))
      await expect(page.locator('article .prose')).not.toBeEmpty();
  }
});
test('ratio', async ({ page }) => {
  await page.goto('/analytics');
  await page.getByLabel('Gold price').fill('2400');
  await page.getByLabel('Silver price').fill('30');
  await expect(page.locator('output')).toHaveText('80.00 : 1');
});
