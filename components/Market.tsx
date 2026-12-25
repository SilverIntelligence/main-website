import { positions, source } from '@/lib/positions';
import Link from 'next/link';
export default async function Market({ history = false }) {
  const rows = await positions();
  const [now, prev] = rows;
  const format = (n: number) => n.toLocaleString('en-US');
  return (
    <section className="market" id="positions">
      <small>COMEX silver · Futures only</small>
      {now ? (
        <>
          <div className="figures">
            {[
              ['Open interest', now.open],
              ['Non-commercial net', now.net],
              ['Change in net', now.net - prev.net],
            ].map(([title, n]) => (
              <div key={title}>
                {title}
                <strong>{format(Number(n))}</strong>
              </div>
            ))}
          </div>
          <p>
            Contracts as of {now.date} · Change since {prev.date}
            {Date.now() - Date.parse(now.date) > 10 * 86400000 ? ' · Archived data' : ''}
          </p>
          {history ? (
            <>
              <p>
                Net positions subtract reported non-commercial shorts from longs. Open interest
                counts outstanding contracts across all participants.
              </p>
              <figure className="position-chart">
                <figcaption>Non-commercial net contracts · Oldest to newest</figcaption>
                <svg
                  viewBox="0 0 600 150"
                  role="img"
                  aria-label="Net contracts by report date. Exact counts appear in the weekly history below."
                >
                  <line x1="0" y1="75" x2="600" y2="75" stroke="#8195aa" />
                  {rows
                    .slice()
                    .reverse()
                    .map((r, i) => {
                      const size =
                        (Math.abs(r.net) * 68) /
                        Math.max(1, ...rows.map((row) => Math.abs(row.net)));
                      const width = 600 / rows.length;
                      return (
                        <rect
                          key={r.date}
                          x={i * width + width * 0.1}
                          y={r.net < 0 ? 75 : 75 - size}
                          width={width * 0.8}
                          height={size}
                          fill={r.net < 0 ? '#ff998e' : '#78d6e8'}
                        >
                          <title>{r.date + ' · ' + format(r.net)}</title>
                        </rect>
                      );
                    })}
                </svg>
                <div>
                  {rows[rows.length - 1].date}
                  <span>Zero at center</span>
                  {now.date}
                </div>
              </figure>
              <details>
                <summary>View weekly history</summary>
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Open interest</th>
                      <th>Net</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.date}>
                        <td>{r.date}</td>
                        <td>{format(r.open)}</td>
                        <td>{format(r.net)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </>
          ) : (
            <Link href="/analytics#positions">See weekly positions →</Link>
          )}
        </>
      ) : (
        <p>Position data unavailable. Check the source report.</p>
      )}
      <a href={source}>CFTC report ↗</a>
    </section>
  );
}
