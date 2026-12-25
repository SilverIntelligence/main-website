import { daily } from '@/lib/daily';
export const dynamic = 'force-dynamic';
export async function GET() {
  const rows = await daily();
  if (rows.length)
    return Response.json(rows, {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=600',
      },
    });
  return Response.json([], { status: 503, headers: { 'Cache-Control': 'no-store' } });
}
