import { expect, test, vi } from 'vitest';
import { getAllMdxFiles, getMdxBySlug, parseArticle } from '@/lib/content';
import { checkReadings, reading } from '@/lib/reading';

test.each([
  ['title', 'title: " "'],
  ['description', 'description:'],
  ['date', 'date: 2026-02-29'],
  ['date', 'date: yesterday'],
])('invalid %s identifies the article and field', (field, line) => {
  const raw = ['---', 'title: New note', 'description: A note', 'date: 2026-02-28', '---', 'Body']
    .map((s) => (s.startsWith(field + ':') ? line : s))
    .join('\n');
  expect(() => parseArticle('research', 'new-note', raw)).toThrow(
    new RegExp('new-note.mdx.*' + field)
  );
});
test('historical entries retain defaults', () => {
  for (const type of ['blog', 'docs'] as const)
    expect(parseArticle(type, 'legacy', 'Body').metadata).toMatchObject({
      title: 'legacy',
      tags: [],
    });
});
test('all research loads consistently and reading prompts track published slugs', async () => {
  const articles = await getAllMdxFiles('research');
  for (const article of articles)
    expect(await getMdxBySlug('research', article.slug)).toEqual(article);
  const slugs = articles.map((a) => a.slug);
  expect(() => checkReadings(slugs.slice(1))).toThrow(slugs[0]);
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    checkReadings([...slugs, 'new-note']);
    expect(warning).toHaveBeenCalledWith(expect.stringContaining('new-note'));
    expect(reading('new-note').topic).toBe('Research');
  } finally {
    warning.mockRestore();
  }
});
