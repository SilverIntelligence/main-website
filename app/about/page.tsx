import { Join } from '@/components/Join';
import { generateMetadata } from '@/lib/og';
export const metadata = generateMetadata({
  title: 'About Wall Street Silver',
  description: 'About Wall Street Silver · Wall Street Silver',
  path: '/about',
});
export default function Page() {
  return (
    <div className="wrap reading">
      <small>Wall Street Silver</small>
      <h1>About Wall Street Silver</h1>
      <p>
        Dimitri Lafleur runs Wall Street Silver, a community for people who follow silver, from
        physical collectors to market researchers.
      </p>
      <h2>How we research silver</h2>
      <p>
        We collect inventory reports, prices and public discussion. We keep the source with each
        record, align dates and compare changes. A shift in conversation gives us a question to
        investigate. Readers can challenge our interpretation and bring new evidence.
      </p>
      <div className="actions">
        <Join />
      </div>
    </div>
  );
}
