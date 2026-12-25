import { comparison, day, type Observation } from '@/lib/history';
export default function Comparison({ rows, days }: { rows: Observation[]; days: number }) {
  const result = comparison(rows, days);
  if (!result) return <div>Too few matching dates to compare both metals.</div>;
  const { first, last, change } = result;
  return (
    <div className="market">
      <small>
        {first.date} – {last.date} · Matching dates
        {Date.now() - Date.parse(last.date) > 4 * day ? ' · Archived data' : ''}
      </small>
      <div className="figures">
        {(['silver', 'gold', 'ratio'] as const).map((asset) => (
          <div key={asset}>
            {asset === 'ratio' ? 'Gold / silver' : asset === 'silver' ? 'Silver' : 'Gold'}
            <strong>
              {change(asset) > 0 ? '+' : ''}
              {change(asset).toFixed(2)}%
            </strong>
            {asset === 'ratio'
              ? last.ratio.toFixed(2) + ' : 1'
              : '$' + last[asset].toFixed(2) + ' / oz'}
          </div>
        ))}
      </div>
      <div>
        Changes use the first and last shared observations in the window.{' '}
        <a href="https://frankfurter.dev/">Frankfurter daily rates ↗</a>
      </div>
    </div>
  );
}
