'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { current, paired, type Snapshot } from '@/lib/spot';
import Ratio from './Ratio';
import PriceChart from './PriceChart';
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export default function Spot({ calculator = false }) {
  const [snapshot, set] = useState<Snapshot>();
  const [now, tick] = useState(0);
  const [missing, mark] = useState<Snapshot>({});
  useEffect(() => {
    let disposed = false,
      busy = false;
    async function load() {
      if (document.hidden || busy) return;
      busy = true;
      let data: Snapshot = {};
      try {
        const r = await fetch('/api/spot', { signal: AbortSignal.timeout(8000) });
        if (r.ok) data = await r.json();
      } catch {
        // Retain last known prices with an explicit status.
      }
      busy = false;
      if (disposed) return;
      tick(Date.now());
      mark(data);
      set((old) => ({ XAG: data.XAG ?? old?.XAG, XAU: data.XAU ?? old?.XAU }));
    }
    function visible() {
      tick(Date.now());
      void load();
    }
    visible();
    const timer = setInterval(visible, 30000);
    document.addEventListener('visibilitychange', visible);
    return () => {
      disposed = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', visible);
    };
  }, []);
  const pair = paired(missing, now);
  const ratio = pair ? (pair.gold / pair.silver).toFixed(2) + ' : 1' : '—';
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
        {calculator ? 'Refreshes every 30s' : <Link href="/analytics#ratio">Open charts →</Link>}
      </div>
    </section>
  );
  return calculator ? (
    <>
      {content}
      <PriceChart />
      <h2>Gold-to-silver ratio</h2>
      <Ratio pair={pair} />
    </>
  ) : (
    <div className="spot">
      <div className="wrap">{content}</div>
    </div>
  );
}
