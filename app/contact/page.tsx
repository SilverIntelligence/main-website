import { Join } from '@/components/Join';
import { generateMetadata } from '@/lib/og';
export const metadata = generateMetadata({
  title: 'Contact Wall Street Silver',
  description: 'Contact Wall Street Silver · Wall Street Silver',
  path: '/contact',
});
export default function Page() {
  return (
    <div className="wrap reading">
      <small>Wall Street Silver</small>
      <h1>Contact Wall Street Silver</h1>
      <p>
        For questions about the website, email{' '}
        <a href="mailto:admin@wallstreetsilver.app">admin@wallstreetsilver.app</a>.
      </p>
      <div className="actions">
        <Join />
      </div>
    </div>
  );
}
