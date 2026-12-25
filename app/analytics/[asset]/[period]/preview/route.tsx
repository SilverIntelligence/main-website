import { ImageResponse } from 'next/og';
import { charts } from '@/lib/charts';
import { daily } from '@/lib/daily';
import { series } from '@/lib/history';
export async function GET(
  _: Request,
  { params }: { params: Promise<{ asset: string; period: string }> }
) {
  const { asset, period } = await params;
  const chart = charts.find((c) => c.asset === asset && c.period === period);
  if (!chart) return new Response(null, { status: 404 });
  const points = series(await daily(), chart.asset, chart.days);
  const end = points.at(-1);
  const values = points.map((p) => p.value),
    lo = Math.min(...values),
    hi = Math.max(...values);
  const color = asset === 'gold' ? '#f4b259' : '#78d6e8';
  const valid = end && points.length > 1;
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#0d1722',
          color: 'white',
          padding: 64,
          width: '100%',
          height: '100%',
          fontSize: 32,
        }}
      >
        <div style={{ color }}>WALL STREET SILVER</div>
        <div style={{ fontSize: 64 }}>{chart.title}</div>
        {valid ? (
          <svg width="1060" height="210">
            <polyline
              fill="none"
              stroke={color}
              strokeWidth="5"
              points={points
                .map(
                  (p) =>
                    ((p.time - points[0].time) / (end.time - points[0].time)) * 1050 +
                    5 +
                    ',' +
                    (hi === lo ? 105 : 205 - (200 * (p.value - lo)) / (hi - lo))
                )
                .join(' ')}
            />
          </svg>
        ) : (
          <div>Daily history unavailable</div>
        )}
        <div>
          {valid
            ? new Date(end.time).toISOString().slice(0, 10) +
              ' · ' +
              end.value.toFixed(2) +
              (asset === 'ratio' ? ' : 1' : ' USD / troy oz') +
              ' · Frankfurter'
            : 'Source · Frankfurter'}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { 'Cache-Control': valid ? 'public, s-maxage=3600' : 'no-store' },
    }
  );
}
