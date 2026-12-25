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
      t < now - 740 * day ||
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

export function comparison(rows: Observation[], days: number) {
  const paired = rows.filter((r): r is Required<Observation> =>
    Boolean(r.silver && r.gold && r.ratio)
  );
  const end = rows.at(-1);
  if (!end) return;
  const range = paired.filter((r) => Date.parse(end.date) - Date.parse(r.date) <= days * day);
  if (range.length < 2) return;
  const first = range[0],
    last = range[range.length - 1];
  const change = (asset: Asset) => 100 * (last[asset] / first[asset] - 1);
  return { first, last, change };
}
