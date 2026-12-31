import Pricing from '@/components/Pricing';
import { generateMetadata } from '@/lib/og';
import Offers from './Offers';
export const metadata = generateMetadata({
  title: 'Silver premium calculator',
  description:
    'Compare the cost per fine troy ounce of two silver offers, including shipping, taxes and fees.',
  path: '/tools/premium',
});
export default function Page() {
  return (
    <div className="wrap tools">
      <small>Physical silver · USD</small>
      <h1>Silver premium calculator</h1>
      <p>
        Compare the same amount of pure silver across different products. Enter shipping, tax and
        fees once per order. Leave optional costs blank for zero.
      </p>
      <Offers />
      <Pricing />
      <h2>Track your purchases privately</h2>
      <p>
        Calculate weighted cost per ounce and total premium offline. Open the downloaded file in
        your browser and print or save a PDF before closing.
      </p>
      <a download href="/silver-worksheet.html">
        Download blank worksheet (HTML) ↓
      </a>
    </div>
  );
}
