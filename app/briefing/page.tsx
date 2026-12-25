import Link from 'next/link';
import { daily } from '@/lib/daily';
import { generateMetadata } from '@/lib/og';
import Market from '@/components/Market';
import Comparison from '@/components/Comparison';
import { Join } from '@/components/Join';
export const revalidate = 3600;
export const metadata = generateMetadata({
  title: 'Weekly silver briefing',
  description:
    'Compare silver, gold and their ratio over seven days alongside the latest two silver futures reports.',
  path: '/briefing',
});
export default async function Briefing() {
  const rows = await daily();
  return (
    <div className="wrap reading">
      <small>Wall Street Silver · Weekly briefing</small>
      <h1>Silver’s week in context</h1>
      <p>
        Which metal gained ground against the other? Start with the last seven days of daily
        reference prices, then check the dates on the futures reports.
      </p>
      {rows.length ? (
        <Comparison rows={rows} days={7} />
      ) : (
        <p>
          Daily prices unavailable. <a href="https://frankfurter.dev/">Check Frankfurter ↗</a>
        </p>
      )}
      <div className="actions">
        <Link href="/analytics/silver/7d">Silver →</Link>
        <Link href="/analytics/gold/7d">Gold →</Link>
        <Link href="/analytics/ratio/7d">Gold-to-silver ratio →</Link>
      </div>
      <h2>What changed in futures?</h2>
      <Market />
      <p>
        The change compares two CFTC reports. Their dates can differ from the price window. Open the
        report and check whether longs, shorts or both changed.
      </p>
      <Link href="/research/reading-silver-positions">Walk through an example →</Link>
      <h2>Community question</h2>
      <small>Editor’s pick · December 25, 2026</small>
      <p>
        In the archive discussion{' '}
        <a href="https://www.reddit.com/r/Wallstreetsilver/comments/xrfd1u">Gold Vs Silver ↗</a>,
        stackers compare their holdings by value and by weight. If you kept the same ounces of each
        metal this week, how would each metal’s share of the total value have changed?
      </p>
      <p>
        Share the two dates and your calculation in a new discussion. The figures above roll
        forward, so save the CSV if you want others to check your starting point.
      </p>
      <Join />
    </div>
  );
}
