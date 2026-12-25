import Link from 'next/link';
import { notFound } from 'next/navigation';
import { generateMetadata as meta } from '@/lib/og';
import { Join } from '@/components/Join';
const lessons = [
  {
    topic: 'gold-silver-ratio',
    title: 'How to read the gold-to-silver ratio',
    description:
      'Divide the gold price by the silver price using the same currency, weight and observation date.',
    example:
      'At $2,400 for gold and $30 for silver, one ounce of gold has the same reference value as 80 ounces of silver. If silver rises to $32 while gold stays at $2,400, the ratio falls to 75.',
    question:
      'Could the ratio fall even if both metals lost value? Compare their percentage changes on the same dates.',
    path: '/analytics/ratio/30d',
    action: 'Explore the ratio',
    source: 'https://frankfurter.dev/',
    label: 'Frankfurter daily exchange rates',
  },
  {
    topic: 'silver-futures',
    title: 'How to read silver futures positioning',
    description:
      'Compare non-commercial net contracts with open interest in the CFTC Legacy futures-only report for silver, code 084691.',
    example:
      'Subtract shorts from longs within the same category. A move from 8,000 to 10,000 net contracts could come from 2,000 fewer shorts. Open interest counts outstanding contracts across all categories.',
    question:
      'Which column changed most between the latest two reports? Quote the report dates and both counts.',
    path: '/analytics#positions',
    action: 'Check the weekly table',
    source: 'https://publicreporting.cftc.gov/Commitments-of-Traders/Legacy-Futures-Only/6dca-aqww',
    label: 'CFTC Legacy futures only',
  },
];
type Props = { params: Promise<{ topic: string }> };
export function generateStaticParams() {
  return lessons.map(({ topic }) => ({ topic }));
}
async function lesson({ params }: Props) {
  const { topic } = await params;
  return lessons.find((l) => l.topic === topic) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const { topic, title, description } = await lesson(props);
  return meta({ title, description, path: '/learn/' + topic });
}
export default async function Page(props: Props) {
  const l = await lesson(props);
  return (
    <div className="wrap reading">
      <article>
        <small>Silver field guide</small>
        <h1>{l.title}</h1>
        <p>{l.description}</p>
        <h2>Worked example</h2>
        <p>{l.example}</p>
        <div className="actions">
          <Link href={l.path}>{l.action} →</Link>
          <a href={l.source}>{l.label} ↗</a>
        </div>
        <h2>Check it together</h2>
        <p>{l.question}</p>
        <Join />
      </article>
    </div>
  );
}
