import { day, observations } from '@/lib/history';
export const dynamic = 'force-dynamic';
export async function GET() {
  const now = Date.now();
  const from = new Date(now - 374 * day).toISOString().slice(0, 10);
  try {
    const r = await fetch(
      'https://api.frankfurter.dev/v2/rates?base=USD&quotes=XAU,XAG&from=' + from,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) }
    );
    if (r.ok) {
      const rows = observations(await r.json(), now);
      if (rows.length > 1)
        return Response.json(rows, {
          headers: {
            'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=600',
          },
        });
    }
  } catch {
    // The independently refreshed spot strip and calculator remain available.
  }
  return Response.json([], { status: 503, headers: { 'Cache-Control': 'no-store' } });
}
