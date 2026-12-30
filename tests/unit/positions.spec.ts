import { afterEach, expect, test, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import Market from '@/components/Market';
import { reports, source, isArchived } from '@/lib/positions';

const current = {
  cftc_contract_market_code: '084691',
  report_date_as_yyyy_mm_dd: '2026-01-13T00:00:00.000',
  open_interest_all: '12345',
  noncomm_positions_long_all: '1500',
  noncomm_positions_short_all: '2000',
};
const prior = {
  ...current,
  report_date_as_yyyy_mm_dd: '2026-01-06T00:00:00.000',
  noncomm_positions_long_all: '2200',
};
const boundary = Date.parse('2026-01-23T00:00:00Z');
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
test('reports require paired descending silver records and unsigned counts', () => {
  expect(reports.parse([current, prior]).map((r) => r.net)).toEqual([-500, 200]);
  for (const rows of [
    [current],
    [current, current],
    [prior, current],
    [{ ...current, cftc_contract_market_code: '123456' }, prior],
    [{ ...current, open_interest_all: '1.2' }, prior],
  ]) {
    expect(reports.safeParse(rows).success).toBe(false);
  }
});
test('only reports older than ten days are archived', () => {
  expect(isArchived('2026-01-13', boundary)).toBe(false);
  expect(isArchived('2026-01-13', boundary + 1)).toBe(true);
});
async function show(now: number, status = 200) {
  vi.spyOn(Date, 'now').mockReturnValue(now);
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json([current, prior], { status }))
  );
  render(await Market({ history: true }));
  expect(screen.getByRole('link')).toHaveAttribute('href', source);
}
test('fresh weekly figures and history render from the provider response', async () => {
  await show(boundary);
  expect(screen.queryByText(/Archived data/)).toBeNull();
  expect(screen.getByText('-700')).toBeInTheDocument();
  const body = document.querySelector('tbody')!;
  expect(
    within(body)
      .getAllByRole('cell', { hidden: true })
      .map((c) => c.textContent)
  ).toEqual(['2026-01-13', '12,345', '-500', '2026-01-06', '12,345', '200']);
});
test('archived data retains the history', async () => {
  await show(boundary + 1);
  expect(screen.getByText(/Archived data/)).toBeVisible();
  expect(screen.getByText('View weekly history')).toBeVisible();
});
test('outages keep the source without fabricated figures', async () => {
  await show(boundary, 503);
  expect(screen.getByText(/Position data unavailable/)).toBeVisible();
  expect(document.querySelector('table')).toBeNull();
});
