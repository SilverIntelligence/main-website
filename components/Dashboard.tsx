'use client';
import Pricing from '@/components/Pricing';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { track } from '@vercel/analytics';
import { current, type SymbolCode } from '@/lib/spot';
import { series } from '@/lib/history';
import { chartPath } from '@/lib/charts';
import Plot from './Plot';
import { usePriceHistory } from './usePriceHistory';
import { useSpot } from './useSpot';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export default function Dashboard({ children }: { children: ReactNode }) {
  const { snapshot, missing, now, ratio } = useSpot();
  const { rows, failed, retry } = usePriceHistory();
  const [days, set] = useState(30);
  const points = series(rows, 'silver', days);
  function quote(symbol: SymbolCode) {
    const q = snapshot?.[symbol];
    const fresh = missing[symbol] && current(q, now);
    return (
      <div className="ticker">
        <small>
          {symbol === 'XAG' ? 'Silver' : 'Gold'} · {symbol}/USD
        </small>
        <strong>{q ? usd.format(q.price) : '—'}</strong>
        {q ? (
          <time dateTime={q.updatedAt}>
            {fresh ? 'Spot' : 'Last quote'} · {q.updatedAt.slice(0, 19).replace('T', ' ')} UTC
          </time>
        ) : snapshot ? (
          'Quote unavailable'
        ) : (
          'Loading quote…'
        )}
      </div>
    );
  }
  return (
    <div className="desk">
      <div className="primary">
        <div className="leadprice">
          {quote('XAG')}
          <div>
            USD per troy ounce · <a href="https://gold-api.com/">Gold API ↗</a>
            <br />
            <Link href="/learn">Buying your first ounce? →</Link>
          </div>
        </div>
        <section className="history mini" aria-label="Daily silver reference">
          <div className="selectors">
            <h2>Daily reference</h2>
            <div>
              {[7, 30, 365].map((n) => (
                <button key={n} aria-pressed={days === n} onClick={() => set(n)}>
                  {n === 365 ? '1Y' : n + 'D'}
                </button>
              ))}
            </div>
          </div>
          {failed && (
            <p role="status">
              Daily prices unavailable. {rows.length ? 'Showing last download. ' : ''}
              <button onClick={retry}>Retry</button>
            </p>
          )}
          {points.length > 1 ? (
            <Plot key={days} points={points} asset="silver" />
          ) : (
            !failed && (
              <p>
                {rows.length ? 'Too few observations for this range.' : 'Loading daily prices…'}
              </p>
            )
          )}
          <div className="chartfoot">
            <a href="https://frankfurter.dev/">Frankfurter ↗</a>
            <Link
              href={chartPath('silver', days)}
              onClick={() => track('Full chart opened', { days })}
            >
              Full chart →
            </Link>
          </div>
        </section>
        <Pricing />
      </div>
      <aside>
        <div className="bench">
          {quote('XAU')}
          <Link href="/analytics#ratio">
            <small>Gold / silver</small>
            <strong>{ratio}</strong>Ratio chart →
          </Link>
        </div>
        {children}
      </aside>
    </div>
  );
}
