import { getAllMdxFiles } from '@/lib/mdx';
export const dynamic = 'force-static';
export async function GET() {
  const base = 'https://www.wallstreetsilver.app';
  const items = (await getAllMdxFiles('research'))
    .map(
      ({ slug, metadata }) =>
        '<item><title>' +
        metadata.title.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
        '</title><link>' +
        base +
        '/research/' +
        slug +
        '</link></item>'
    )
    .join('');
  return new Response(
    '<rss version="2.0"><channel><title>Wall Street Silver</title><link>' +
      base +
      '</link><description>Silver research</description>' +
      items +
      '</channel></rss>',
    { headers: { 'Content-Type': 'application/rss+xml' } }
  );
}
