import { parseQuote, type Snapshot, type SymbolCode } from '@/lib/spot';
export const dynamic = 'force-dynamic';

async function read(symbol: SymbolCode) {
  try {
    const response = await fetch('https://api.gold-api.com/price/' + symbol, {
      signal: AbortSignal.timeout(4500),
      cache: 'no-store',
    });
    if (response.ok) return parseQuote(await response.json(), symbol, Date.now());
  } catch {
    // Keep the other metal available during provider outages.
  }
}

let pending: Promise<Snapshot> | undefined;
let expires = 0;
export async function GET() {
  if (!pending || Date.now() >= expires) {
    expires = Date.now() + 15000;
    pending = Promise.all([read('XAG'), read('XAU')]).then(([XAG, XAU]) => ({ XAG, XAU }));
  }
  const data = await pending;
  return Response.json(data, {
    status: data.XAG || data.XAU ? 200 : 503,
    headers: { 'Cache-Control': 'public, max-age=0, s-maxage=15, stale-while-revalidate=10' },
  });
}
