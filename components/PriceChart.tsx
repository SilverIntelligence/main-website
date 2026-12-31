'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { series, type Asset } from '@/lib/history';
import Comparison from './Comparison';
import ChartTools from './ChartTools';
import Plot, { assets } from './Plot';
import { usePriceHistory } from './usePriceHistory';
import { ranges, chartPath, parseChartHash } from '@/lib/charts';
export default function PriceChart({ selection }: { selection?: { asset: Asset; days: number } }) {
  const router = useRouter();
  const [local, setLocal] = useState<{ asset: Asset; days: number }>({ asset: 'silver', days: 30 });
  const { asset, days } = selection ?? local;
  const shared = Boolean(selection);
  const { rows, failed, retry } = usePriceHistory();
  function changeView(key: Asset, period: number) {
    if (shared) {
      router.push(chartPath(key, period), { scroll: false });
      return;
    }
    setLocal({ asset: key, days: period });
    window.history.replaceState(null, '', '#' + key + '-' + period);
  }
  useEffect(() => {
    if (shared) {
      document.getElementById('charts')?.scrollIntoView();
      return;
    }
    function selectHash() {
      const next = parseChartHash(location.hash);
      if (next) {
        setLocal(next);
        document.getElementById('charts')?.scrollIntoView();
      }
    }
    selectHash();
    window.addEventListener('hashchange', selectHash);
    return () => window.removeEventListener('hashchange', selectHash);
  }, [shared]);
  const points = series(rows, asset, days);
  return (
    <section className={'history ' + asset} aria-label="Price history" id="charts">
      <div className="selectors">
        <div role="group" aria-label="Chart series">
          {(Object.keys(assets) as Asset[]).map((key) => (
            <button key={key} aria-pressed={key === asset} onClick={() => changeView(key, days)}>
              {assets[key]}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Chart range">
          {ranges.map(([n, label]) => (
            <button key={n} aria-pressed={days === n} onClick={() => changeView(asset, n)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {failed && (
        <div role="status">
          History unavailable. {rows.length > 0 ? 'Showing the last download. ' : ''}
          <button onClick={retry}>Retry</button>
        </div>
      )}
      {points.length > 1 ? (
        <Plot key={asset + days + ':' + points[0].time} points={points} asset={asset} />
      ) : rows.length ? (
        <p>Too few observations for this range.</p>
      ) : !failed ? (
        <p>Loading daily prices…</p>
      ) : null}
      {points.length > 1 && (
        <ChartTools key={asset + days} asset={asset} days={days} points={points} />
      )}
      <div className="source">
        Daily reference rates from <a href="https://frankfurter.dev/">Frankfurter ↗</a> ·{' '}
        {asset === 'ratio' ? 'Gold divided by silver on matching dates.' : 'USD per troy ounce.'}{' '}
        These can differ from live spot quotes.
      </div>
      {points.length > 1 && (
        <details className="compare">
          <summary>Compare silver and gold over {days} days</summary>
          <Comparison rows={rows} days={days} />
        </details>
      )}
    </section>
  );
}
