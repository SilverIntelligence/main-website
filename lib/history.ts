export const day = 86400000;
export type Asset = 'silver' | 'gold' | 'ratio';
export type Observation = { date: string; silver?: number; gold?: number; ratio?: number };
export type Point = { time: number; value: number };

// The USD base returns metal ounces per dollar. Invert before dividing prices.
export function observations(input: unknown, now: number): Observation[] {
  if (!Array.isArray(input)) return [];
  const dates = new Map<string, Observation>();
  for (const r of input) {
    if (
      r?.base !== 'USD' ||
      (r.quote !== 'XAG' && r.quote !== 'XAU') ||
      !Number.isFinite(r.rate) ||
      r.rate <= 0 ||
      !Number.isFinite(1 / r.rate)
    )
      continue;
    if (typeof r.date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(r.date)) continue;
    const t = Date.parse(r.date);
    if (
      !Number.isFinite(t) ||
      t > now ||
      t < now - 375 * day ||
      new Date(t).toISOString().slice(0, 10) !== r.date
    )
      continue;
    const row: Observation = dates.get(r.date) ?? { date: r.date };
    if (r.quote === 'XAG') row.silver = 1 / r.rate;
    else row.gold = 1 / r.rate;
    if (row.gold && row.silver) row.ratio = row.gold / row.silver;
    dates.set(r.date, row);
  }
  return Array.from(dates.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function series(rows: Observation[], asset: Asset, days: number): Point[] {
  const end = rows[rows.length - 1];
  if (!end) return [];
  const start = Date.parse(end.date) - days * day;
  return rows.flatMap((row) => {
    const time = Date.parse(row.date),
      value = row[asset];
    return time >= start && value && Number.isFinite(value) ? [{ time, value }] : [];
  });
}
