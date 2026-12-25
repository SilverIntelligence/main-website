import { chartPath } from '@/lib/charts';
import { useEffect, useRef } from 'react';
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
  const tools = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        track('Chart tools viewed', { asset, days });
      }
    });
    if (tools.current) observer.observe(tools.current);
    return () => observer.disconnect();
  }, [asset, days]);
  async function copy() {
    const url = location.origin + chartPath(asset, days);
    try {
      await navigator.clipboard.writeText(url);
      track('Chart link copied', { asset, days });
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
    <div ref={tools} className="chart-tools">
      <div>
        <strong>
          {asset === 'ratio' ? 'Which metal gained ground' : 'What shaped ' + asset + ' prices'}{' '}
          over {days} days?
        </strong>
        <a
          href={
            'https://www.reddit.com/r/Wallstreetsilver/search/?restrict_sr=1&q=' +
            encodeURIComponent(topics[asset])
          }
          onClick={() => track('Chart discussion', { asset, days })}
        >
          Discuss {asset === 'ratio' ? 'the ratio' : asset} on Reddit ↗
        </a>
      </div>
      <div className="exports">
        <button onClick={copy}>Copy chart link</button>
        <button onClick={download}>Download CSV ↓</button>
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
