import Market from '@/components/Market';
export const revalidate = 3600;
import Spot from '@/components/Spot';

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
      <Spot calculator />
      <h2>Silver futures positioning</h2>
      <Market history />
      <div className="actions">
        <Join />
      </div>
    </div>
  );
}
