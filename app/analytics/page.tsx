import Market from '@/components/Market';
export const revalidate = 3600;
import Ratio from '@/components/Ratio';

import { Join } from '@/components/Join';
import { generateMetadata } from '@/lib/og';
export const metadata = generateMetadata({
  title: 'Silver analytics',
  description: 'Gold-to-silver ratio · Wall Street Silver',
  path: '/analytics',
});
export default function Page() {
  return (
    <div className="wrap reading">
      <small>Wall Street Silver</small>
      <h1>Silver analytics</h1>
      <Market history />
      <h2>Gold-to-silver ratio</h2>
      <Ratio />
      <div className="actions">
        <Join />
      </div>
    </div>
  );
}
