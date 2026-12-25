import { Topics } from '@/components/Library';
import Link from 'next/link';
import { Join } from '@/components/Join';
import { generateMetadata } from '@/lib/og';
export const metadata = generateMetadata({
  title: 'Join Wall Street Silver',
  description: 'Join Wall Street Silver · Wall Street Silver',
  path: '/community',
});
export default function Page() {
  return (
    <div className="wrap reading">
      <small>Wall Street Silver</small>
      <h1>Join Wall Street Silver</h1>
      <p>
        Start on Reddit. Choose a discussion below, read the community rules, then select Join on
        the subreddit. Introduce yourself with a question or share a source you found useful.
      </p>
      <div className="actions">
        <Join />
        <a href="https://x.com/WallStreetSilv">WSS on X ↗</a>
        <a href="https://www.youtube.com/@rWallStreetSilver/">WSS on YouTube ↗</a>
      </div>
      <h2>Find a discussion</h2>
      <Topics />
      <h2>Start with a chart</h2>
      <p>
        What moved more this month, silver or gold? Compare the percentage changes over the same
        dates. If the ratio rose, gold gained ground relative to silver, even if both prices fell.
      </p>
      <div className="actions">
        <Link href="/analytics#silver-30">Silver ↗</Link>
        <Link href="/analytics#gold-30">Gold ↗</Link>
        <Link href="/analytics#ratio-30">Gold-to-silver ratio ↗</Link>
      </div>
      <p>
        When you share a chart, include the dates and source. The link follows the latest data, so
        download the CSV to keep the exact figures you used.
      </p>
    </div>
  );
}
