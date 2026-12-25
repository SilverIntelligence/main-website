import Link from 'next/link';
import { reading } from '@/lib/reading';
import Stories from '@/components/Stories';
import { Join } from '@/components/Join';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { getAllSlugs, getMdxBySlug, mdxOptions } from '@/lib/mdx';
import { generateMetadata as genMeta } from '@/lib/og';

import Callout from '@/components/Callout';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllSlugs('research');
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const research = await getMdxBySlug('research', slug);

  if (!research) {
    return {};
  }

  return genMeta({
    title: research.metadata.title,
    description: research.metadata.description || 'Wall Street Silver research',
    path: `/research/${slug}`,
    type: 'article',
    publishedTime: research.metadata.date,
    tags: research.metadata.tags,
  });
}

export default async function ResearchPage({ params }: Props) {
  const { slug } = await params;
  const research = await getMdxBySlug('research', slug);

  if (!research) {
    notFound();
  }

  const related = reading(slug);
  const components = {
    Callout,
  };

  return (
    <div className="wrap reading">
      <article>
        <small>
          {research.metadata.date?.slice(0, 10)} ·{' '}
          {Math.ceil(research.content.split(/\s+/).length / 220)} min read
        </small>
        <h1>{research.metadata.title}</h1>
        <div className="prose prose-invert">
          <MDXRemote
            source={research.content}
            options={mdxOptions as any}
            components={components}
          />
        </div>
        <div className="actions">
          <Link href={related.chart}>
            {related.topic === 'Futures' ? 'View weekly positions' : 'Explore the chart'} →
          </Link>
          <Link href={'/videos#' + related.interview}>
            Watch the {related.interview} interview →
          </Link>
        </div>
        <h2>{related.question}</h2>
        <p>Bring your sources and questions to r/Wallstreetsilver.</p>
        <Join />
        <h2>More research</h2>
        <Stories exclude={slug} />
      </article>
    </div>
  );
}
