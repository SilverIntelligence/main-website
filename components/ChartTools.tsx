import { useState } from 'react';
import { track } from '@vercel/analytics';
import type { Asset, Point } from '@/lib/history';

const topics = { silver: 'silver price', gold: 'gold price', ratio: 'gold silver ratio' };
const iso = (point: Point) => new Date(point.time).toISOString().slice(0, 10);

export default function ChartTools({
  asset,
  days,
  points,
}: {
  asset: Asset;
  days: number;
  points: Point[];
}) {
  const [message, setMessage] = useState('');
  const [fallback, setFallback] = useState('');
  async function copy() {
    const url = location.origin + '/analytics#' + asset + '-' + days;
    try {
      await navigator.clipboard.writeText(url);
      setFallback('');
      setMessage('Link copied. It opens the same rolling range.');
    } catch {
      setFallback(url);
      setMessage('Select and copy the link below.');
    }
  }
  function download() {
    const column = asset === 'ratio' ? 'gold_to_silver_ratio' : asset + '_usd_per_troy_ounce';
    const csv = [
      'date,' + column + ',source',
      ...points.map((p) => iso(p) + ',' + p.value + ',Frankfurter'),
    ].join('\r\n');
    const file = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = file;
    link.download =
      ['wss', asset, iso(points[0]), iso(points[points.length - 1])].join('_') + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(file), 30000);
  }
  return (
    <div className="chart-tools">
      <div>
        <button onClick={copy}>Copy chart link</button>
        <button onClick={download}>Download CSV ↓</button>
        <a
          href={
            'https://www.reddit.com/r/Wallstreetsilver/search/?restrict_sr=1&q=' +
            encodeURIComponent(topics[asset])
          }
          onClick={() => track('Chart discussion', { asset, days })}
        >
          Browse WSS discussions ↗
        </a>
      </div>
      <div role="status">{message}</div>
      {fallback && (
        <input
          aria-label="Chart link"
          readOnly
          value={fallback}
          onFocus={(e) => e.target.select()}
        />
      )}
    </div>
  );
}
