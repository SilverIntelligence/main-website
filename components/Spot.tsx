'use client';
import Pricing from '@/components/Pricing';
import { useSpot } from './useSpot';
import Link from 'next/link';
import { current } from '@/lib/spot';
import Ratio from './Ratio';
import PriceChart from './PriceChart';
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export default function Spot() {
  const { snapshot, now, missing, pair, ratio } = useSpot();
  const content = (
    <section className="quotes" aria-label="Spot prices">
      <div>
        <small>Spot prices</small>
        <div>USD per troy ounce</div>
        <a href="https://gold-api.com/">Gold API ↗</a>
      </div>
      {(['XAG', 'XAU'] as const).map((symbol) => {
        const q = snapshot?.[symbol];
        const fresh = missing[symbol] && current(q, now);
        return (
          <div key={symbol}>
            <Link href={symbol === 'XAG' ? '/analytics#silver' : '/analytics#gold'}>
              {symbol === 'XAG' ? 'Silver' : 'Gold'} · {symbol}↗
            </Link>
            <strong>{q ? dollars.format(q.price) : '—'}</strong>
            {q ? (
              <time dateTime={q.updatedAt} className={fresh ? 'fresh' : ''}>
                {fresh ? 'Live · ' : 'Last quote · ' + q.updatedAt.slice(0, 10) + ' '}
                {q.updatedAt.slice(11, 19)} UTC
              </time>
            ) : snapshot ? (
              'Unavailable'
            ) : (
              'Loading…'
            )}
          </div>
        );
      })}
      <div>
        Gold / silver<strong>{ratio}</strong>
        Refreshes every 30s
      </div>
    </section>
  );
  return (
    <>
      {content}
      <Pricing />
      <PriceChart />
      <h2>Gold-to-silver ratio</h2>
      <Ratio pair={pair} />
    </>
  );
}
