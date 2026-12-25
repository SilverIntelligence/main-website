import { reading } from '@/lib/reading';
import Link from 'next/link';
import { getAllMdxFiles } from '@/lib/mdx';
export default async function Stories({ exclude }: { exclude?: string }) {
  const stories = await getAllMdxFiles('research');
  return (
    <>
      {stories
        .filter((s) => s.slug !== exclude)
        .map(({ slug, metadata: m, content }) => (
          <Link key={slug} className="row" href={'/research/' + slug}>
            <div>
              <small>
                {reading(slug).topic} · {m.date?.slice(0, 10)} ·{' '}
                {Math.ceil(content.split(/\s+/).length / 220)} min read
              </small>
              <h3>{m.title}</h3>
              {m.description}
            </div>
            →
          </Link>
        ))}
    </>
  );
}
