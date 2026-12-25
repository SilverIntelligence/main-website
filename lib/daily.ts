import { day, observations } from '@/lib/history';
export async function daily() {
  const now = Date.now();
  const from = new Date(now - 739 * day).toISOString().slice(0, 10);
  try {
    const r = await fetch(
      'https://api.frankfurter.dev/v2/rates?base=USD&quotes=XAU,XAG&from=' + from,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) }
    );
    if (r.ok) {
      const rows = observations(await r.json(), now);
      return rows.length > 1 ? rows : [];
    }
  } catch {
    /* Show the source when daily observations are unavailable. */
  }
  return [];
}
