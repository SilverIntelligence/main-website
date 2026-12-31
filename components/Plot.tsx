import { useRef, useState } from 'react';
import { day, type Asset, type Point } from '@/lib/history';
export const assets = { silver: 'Silver', gold: 'Gold', ratio: 'Gold / silver' };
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

export default function Plot({ points, asset }: { points: Point[]; asset: Asset }) {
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
            {change > 0 ? 'Up +' : change < 0 ? 'Down ' : 'Flat '}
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
