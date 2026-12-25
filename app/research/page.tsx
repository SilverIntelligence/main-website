import Link from 'next/link';
import Stories from '@/components/Stories';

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
      <Link href="/briefing">Read the weekly silver briefing →</Link>
      <Stories />
      <div className="actions">
        <Join />
      </div>
    </div>
  );
}
