import Link from 'next/link';
import { source } from '@/lib/positions';
export default function Pricing() {
  return (
    <details className="pricing">
      <summary>Why is my dealer showing a different price?</summary>
      <dl>
        <dt>Spot · USD per troy ounce</dt>
        <dd>
          <a href="https://gold-api.com/">Gold API ↗</a> supplies the UTC quote. The calculator
          freezes a fresh quote or uses your manual entry. A 14:00 UTC quote marked “Last quote” at
          14:10 is stale.
        </dd>
        <dt>Daily reference · USD per troy ounce</dt>
        <dd>
          The chart uses <a href="https://frankfurter.dev/">Frankfurter ↗</a> daily observations.
          Its return compares the first date with the selected date, initially the last available
          day.
        </dd>
        <dt>Futures · USD per troy ounce</dt>
        <dd>
          Check the contract month and quote time on{' '}
          <a href="https://www.cmegroup.com/markets/metals/precious/silver">CME ↗</a>. Our weekly{' '}
          <a href={source}>CFTC report ↗</a> shows positions in contracts on the report date. It
          provides no futures price.
        </dd>
        <dt>Dealer · USD per item</dt>
        <dd>
          Use your dealer’s checkout total at the time of the offer. Include shipping, tax and fees,
          then divide by fine troy ounces. <Link href="/tools/premium">Compare offers →</Link>
        </dd>
      </dl>
    </details>
  );
}
