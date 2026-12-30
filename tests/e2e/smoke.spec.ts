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
    if (width === 375) await expect(page.getByLabel('Open menu')).toBeVisible();
  });
}
test('published pages', async ({ page, request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)];
  expect(urls.length).toBeGreaterThan(14);
  for (const [, url] of urls) {
    expect(new URL(url).origin).toBe('https://www.wallstreetsilver.app');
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

test('research invites participation and videos load on demand', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /What changed in silver futures/ }).click();
  await expect(page.locator('article .join')).toHaveAttribute(
    'href',
    /reddit.com\/r\/Wallstreetsilver/
  );
  await page.goto('/videos');
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.getByRole('button', { name: /Play interview with Chris/ }).click();
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    /youtube-nocookie.com\/embed\/3Oj0_FsloOM/
  );
});

test('market source, dated history or explicit outage', async ({ page }) => {
  await page.route('**/api/history', (route) =>
    route.fulfill({
      json: [
        { date: '2026-01-01', silver: 30, gold: 2400, ratio: 80 },
        { date: '2026-01-02', silver: 32, gold: 2400, ratio: 75 },
      ],
    })
  );
  await page.goto('/analytics');
  await expect(page.locator('.compare a')).toHaveAttribute('href', /frankfurter.dev/);
  await expect(page.locator('#positions a')).toHaveAttribute('href', /publicreporting.cftc.gov/);
  if (await page.locator('#positions details').count()) {
    await page.locator('#positions summary').click();
    await expect(page.locator('#positions tbody tr').first()).toContainText(/\d{4}-\d{2}-\d{2}/);
  } else await expect(page.locator('#positions')).toContainText('Position data unavailable');
});

test('briefing and field guide lead to the relevant charts and discussion', async ({ page }) => {
  await page.goto('/');
  await page.locator('a[href="/briefing"]').click();
  await expect(page.locator('main .join')).toHaveAttribute('href', /reddit.com/);
  await expect(page.locator('a[href*="comments/"]')).toHaveCount(1);
  await page.locator('a[href="/analytics/ratio/7d"]').click();
  await expect(page.locator('h1')).toContainText('7 days');
  await page.goto('/learn/silver-futures');
  await page.locator('a[href="/analytics#positions"]').click();
  await expect(page.locator('#positions')).toBeInViewport();
  await page.goto('/research/market-data');
  await page.locator('a[href="/videos#markets"]').click();
  await expect(page.locator('#markets')).toBeInViewport();
});

test('research metadata and RSS use the public origin', async ({ page, request }) => {
  const origin = 'https://www.wallstreetsilver.app';
  const path = '/research/market-data';
  await page.goto(path);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', origin + path);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', origin + path);
  const feed = await (await request.get('/feed.xml')).text();
  const links = Array.from(feed.matchAll(/<link>(.*?)<\/link>/g), (m) => m[1]);
  expect(links).toContain(origin + path);
  for (const link of links) expect(new URL(link).origin).toBe(origin);
});

test('newest research reaches every publishing surface', async ({ page, request }) => {
  const { getAllMdxFiles } = await import('../../lib/content');
  const [latest, other] = await getAllMdxFiles('research');
  const path = '/research/' + latest.slug;
  for (const route of ['/', '/research', '/research/' + other.slug]) {
    await page.goto(route);
    await expect(page.locator('a.row[href="' + path + '"] h3')).toHaveText(latest.metadata.title);
  }
  for (const [route, tag] of [
    ['/feed.xml', 'link'],
    ['/sitemap.xml', 'loc'],
  ]) {
    const xml = await (await request.get(route)).text();
    expect(xml).toContain(
      '<' + tag + '>https://www.wallstreetsilver.app' + path + '</' + tag + '>'
    );
  }
});

test('contact links directly to email', async ({ page }) => {
  await page.goto('/contact');
  await expect(page.getByRole('link', { name: 'admin@wallstreetsilver.app' })).toHaveAttribute(
    'href',
    'mailto:admin@wallstreetsilver.app'
  );
  await expect(page.locator('main form')).toHaveCount(0);
});
