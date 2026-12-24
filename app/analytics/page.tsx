import Ratio from '@/components/Ratio';

import { Join } from '@/components/Join';
import { generateMetadata } from '@/lib/og';
export const metadata = generateMetadata({
  title: 'Gold-to-silver ratio',
  description: 'Gold-to-silver ratio · Wall Street Silver',
  path: '/analytics',
});
export default function Page() {
  return (
    <div className="wrap reading">
      <small>Wall Street Silver</small>
      <h1>Gold-to-silver ratio</h1>
      <Ratio />
      <div className="actions">
        <Join />
      </div>
    </div>
  );
}
