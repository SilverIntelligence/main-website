import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const width of [375, 1280])
  test('accessible publishing routes ' + width, async ({ page, request }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 844 });
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const issues: string[] = [];
    for (const [, url] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
      const path = new URL(url).pathname;
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      for (const v of violations)
        issues.push(
          path +
            ' ' +
            v.id +
            ' ' +
            v.nodes
              .map((n) => n.target.join(' '))
              .slice(0, 3)
              .join(',')
        );
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
        issues.push(path + ' overflow');
    }
    expect(issues).toEqual([]);
  });
