export type SymbolCode = 'XAG' | 'XAU';
export type Quote = { symbol: SymbolCode; price: number; updatedAt: string };
export type Snapshot = Partial<Record<SymbolCode, Quote>>;

export function parseQuote(data: unknown, symbol: SymbolCode, now: number): Quote | undefined {
  if (!data || typeof data !== 'object') return;
  const q = data as Record<string, unknown>;
  if (
    q.symbol !== symbol ||
    q.currency !== 'USD' ||
    typeof q.price !== 'number' ||
    !Number.isFinite(q.price) ||
    q.price <= 0 ||
    typeof q.updatedAt !== 'string' ||
    !q.updatedAt.endsWith('Z')
  )
    return;
  const time = Date.parse(q.updatedAt);
  if (!Number.isFinite(time) || time > now + 30000) return;
  return { symbol, price: q.price, updatedAt: q.updatedAt };
}

export function current(q: Quote | undefined, now: number) {
  return !!q && now - Date.parse(q.updatedAt) <= 120000 && Date.parse(q.updatedAt) <= now + 30000;
}

export function paired({ XAG, XAU }: Snapshot, now: number) {
  if (
    XAG &&
    XAU &&
    current(XAG, now) &&
    current(XAU, now) &&
    Math.abs(Date.parse(XAG.updatedAt) - Date.parse(XAU.updatedAt)) <= 60000
  )
    return { gold: XAU.price, silver: XAG.price };
}
