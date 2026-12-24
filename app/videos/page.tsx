import { Videos } from '@/components/Library';
import { Join } from '@/components/Join';
import { generateMetadata } from '@/lib/og';
export const metadata = generateMetadata({
  title: 'Silver market interviews',
  description: 'Silver market interviews · Wall Street Silver',
  path: '/videos',
});
export default function Page() {
  return (
    <div className="wrap reading">
      <small>Wall Street Silver</small>
      <h1>Silver market interviews</h1>
      <Videos />
      <div className="actions">
        <Join />
      </div>
    </div>
  );
}
