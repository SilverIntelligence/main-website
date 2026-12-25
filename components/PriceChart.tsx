'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { day, series, type Asset, type Observation, type Point } from '@/lib/history';
import Comparison from './Comparison';
import ChartTools from './ChartTools';
const assets = { silver: 'Silver', gold: 'Gold', ratio: 'Gold / silver' };
import { ranges, chartPath } from '@/lib/charts';
const date = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
const monthYear = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  month: 'short',
  year: '2-digit',
});
const number = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function PriceChart({ selection }: { selection?: { asset: Asset; days: number } }) {
  const router = useRouter();
  const [local, setLocal] = useState<{ asset: Asset; days: number }>({ asset: 'silver', days: 30 });
  const { asset, days } = selection ?? local;
  const shared = Boolean(selection);
  const [rows, update] = useState<Observation[]>([]);
  const [failed, fail] = useState(false);
  const [attempt, retry] = useState(0);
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
      const [id, period] = location.hash.slice(1).split('-');
      if (id === 'silver' || id === 'gold' || id === 'ratio') {
        setLocal({ asset: id, days: ranges.find(([n]) => String(n) === period)?.[0] ?? 30 });
        document.getElementById('charts')?.scrollIntoView();
      }
    }
    selectHash();
    window.addEventListener('hashchange', selectHash);
    return () => window.removeEventListener('hashchange', selectHash);
  }, [shared]);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch('/api/history', { signal: AbortSignal.timeout(12000) });
        if (!response.ok) throw Error();
        const result = await response.json();
        if (!Array.isArray(result) || !result.length) throw Error();
        if (active) {
          update(result);
          fail(false);
        }
      } catch {
        if (active) fail(true);
      }
    }
    void load();
    const id = setInterval(load, 3600000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [attempt]);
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
          <button
            onClick={() => {
              fail(false);
              retry(attempt + 1);
            }}
          >
            Retry
          </button>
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

function Plot({ points, asset }: { points: Point[]; asset: Asset }) {
  const [cursor, select] = useState<number | null>(null);
  const plot = useRef<HTMLDivElement>(null);
  const last = points.length - 1;
  const index = Math.min(cursor ?? last, last);
  const point = points[index];
  const format = (v: number) =>
    asset === 'ratio' ? number.format(v) + ' : 1' : '$' + number.format(v);
  const values = points.map((p) => p.value);
  const low = Math.min(...values),
    high = Math.max(...values);
  const pad = (high - low) * 0.1 || high * 0.01;
  const span = high - low + 2 * pad;
  const start = points[0].time,
    end = points[last].time;
  const x = (p: Point) => (100 * (p.time - start)) / (end - start);
  const y = (p: Point) => (100 * (high + pad - p.value)) / span;
  const line = points.map((p) => x(p) + ',' + y(p)).join(' ');
  const change = 100 * (point.value / values[0] - 1);
  function inspect(clientX: number) {
    const box = plot.current!.getBoundingClientRect();
    const time = start + ((end - start) * (clientX - box.left)) / box.width;
    select(
      points.reduce(
        (best, p, i) => (Math.abs(p.time - time) < Math.abs(points[best].time - time) ? i : best),
        0
      )
    );
  }
  return (
    <>
      <div className="summary">
        <div>
          <small>
            {assets[asset]} · {date.format(point.time)}
          </small>
          <strong>{format(point.value)}</strong>
        </div>
        <div>
          <b className={change < 0 ? 'down' : 'up'}>
            {change > 0 ? '+' : ''}
            {change.toFixed(2)}%
          </b>{' '}
          since {date.format(start)}
        </div>
      </div>
      {Date.now() - end > 4 * day && <div>Latest available observation · {date.format(end)}</div>}
      <div
        className="plot"
        ref={plot}
        role="slider"
        tabIndex={0}
        aria-label={assets[asset] + ' daily history'}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={index}
        aria-valuetext={date.format(point.time) + ' ' + format(point.value)}
        onKeyDown={(e) => {
          const next: Record<string, number> = {
            ArrowLeft: index - 1,
            ArrowDown: index - 1,
            ArrowRight: index + 1,
            ArrowUp: index + 1,
            Home: 0,
            End: last,
            PageUp: index + 7,
            PageDown: index - 7,
          };
          if (Object.hasOwn(next, e.key)) {
            e.preventDefault();
            select(Math.min(last, Math.max(0, next[e.key])));
          }
        }}
        onPointerDown={(e) => inspect(e.clientX)}
        onPointerMove={(e) => inspect(e.clientX)}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') select(null);
        }}
        onBlur={() => select(null)}
      >
        {[0, 25, 50, 75, 100].map((t) => (
          <div key={t} className="guide" style={{ top: t + '%' }}>
            <span>{number.format(high + pad - (span * t) / 100)}</span>
          </div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".28" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
            </linearGradient>
          </defs>
          <polygon fill="url(#shade)" points={'0,100 ' + line + ' 100,100'} />
          <polyline
            points={line}
            stroke="currentColor"
            fill="none"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
        <div className="cursor" style={{ left: x(point) + '%' }}>
          <i style={{ top: y(point) + '%' }} />
        </div>
      </div>
      <div className="axis">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <span key={t}>
            {end - start >= 300 * day
              ? monthYear.format(start + t * (end - start)).replace(' ', ' ’')
              : date.format(start + t * (end - start)).split(',')[0]}
          </span>
        ))}
      </div>
      <div className="extremes">
        <span>Low {format(low)}</span>
        <span>High {format(high)}</span>
        <span>{points.length} dates</span>
      </div>
    </>
  );
}
