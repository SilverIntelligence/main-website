import Link from 'next/link';

import { Join } from '@/components/Join';
import { generateMetadata } from '@/lib/og';
export const metadata = generateMetadata({
  title: 'A field guide to silver',
  description: 'A field guide to silver · Wall Street Silver',
  path: '/learn',
});
export default function Page() {
  return (
    <div className="wrap reading">
      <small>Wall Street Silver</small>
      <h1>A field guide to silver</h1>
      <p>
        Spot is a market reference price. A dealer’s premium is the difference between a bullion
        product’s price and the value of the silver it contains. Compare quotes using the same
        weight, currency and time.
      </p>
      <div className="actions">
        <Link href="/tools/premium">Compare dealer offers →</Link>
        <Link href="/learn/gold-silver-ratio">Gold-to-silver ratio →</Link>
        <Link href="/learn/silver-futures">Futures positioning →</Link>
        <Link href="/briefing">Weekly briefing →</Link>
      </div>
      <h2>Reading a market claim</h2>
      <p>
        Look for the original report. Check its date, whether the figures are in ounces or tonnes,
        and whether the author is describing holdings or a change in holdings. Bring the source into
        the discussion so others can check it.
      </p>
      <div className="actions">
        <Join />
      </div>
    </div>
  );
}
