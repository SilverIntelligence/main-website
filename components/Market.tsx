import { positions, source } from '@/lib/positions';
import Link from 'next/link';
export default async function Market({ history = false }) {
  const rows = await positions();
  const [now, prev] = rows;
  const format = (n: number) => n.toLocaleString('en-US');
  return (
    <section className="market">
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
            <Link href="/analytics">See weekly positions →</Link>
          )}
        </>
      ) : (
        <p>Position data unavailable. Check the source report.</p>
      )}
      <a href={source}>CFTC report ↗</a>
    </section>
  );
}
