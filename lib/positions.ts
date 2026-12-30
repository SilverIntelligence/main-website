import { z } from 'zod';
export const source =
  'https://publicreporting.cftc.gov/Commitments-of-Traders/Legacy-Futures-Only/6dca-aqww';
const count = z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().safe());
export const reports = z
  .array(
    z.object({
      cftc_contract_market_code: z.literal('084691'),
      report_date_as_yyyy_mm_dd: z.string().datetime({ local: true }),
      open_interest_all: count,
      noncomm_positions_long_all: count,
      noncomm_positions_short_all: count,
    })
  )
  .min(2)
  .transform((rows) =>
    rows.map((r) => ({
      date: r.report_date_as_yyyy_mm_dd.slice(0, 10),
      open: r.open_interest_all,
      net: r.noncomm_positions_long_all - r.noncomm_positions_short_all,
    }))
  )
  .refine((rows) => rows.every((r, i) => !i || rows[i - 1].date > r.date));
export async function positions() {
  try {
    const response = await fetch(
      'https://publicreporting.cftc.gov/resource/6dca-aqww.json?$where=cftc_contract_market_code=%27084691%27&$order=report_date_as_yyyy_mm_dd%20DESC&$limit=12',
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) }
    );
    if (response.ok) return reports.parse(await response.json());
  } catch {
    console.warn('Silver positioning unavailable');
  }
  return [];
}

export function isArchived(date: string, now = Date.now()) {
  return now - Date.parse(date) > 10 * 86400000;
}
