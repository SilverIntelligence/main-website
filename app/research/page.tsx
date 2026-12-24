import Link from 'next/link';

import { Join } from '@/components/Join';
import { generateMetadata } from '@/lib/og';
export const metadata = generateMetadata({
  title: 'Silver research',
  description: 'Silver research · Wall Street Silver',
  path: '/research',
});
export default function Page() {
  return (
    <div className="wrap reading">
      <small>Wall Street Silver</small>
      <h1>Silver research</h1>
      <Link className="row" href="/research/market-data">
        How WSS follows the silver market →
      </Link>
      <Link className="row" href="/research/2025-11-17-silver-market-overview">
        Archive · November 2025 market overview →
      </Link>
      <div className="actions">
        <Join />
      </div>
    </div>
  );
}
