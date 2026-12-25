import type { Asset } from './history';
export const titles = { silver: 'Silver price', gold: 'Gold price', ratio: 'Gold-to-silver ratio' };
export const ranges = [
  [7, '1W'],
  [30, '1M'],
  [90, '3M'],
  [365, '1Y'],
  [730, '2Y'],
] as const;
export function chartPath(asset: Asset, days: number) {
  return '/analytics/' + asset + '/' + (days === 365 ? '1y' : days === 730 ? '2y' : days + 'd');
}
export const charts = (Object.keys(titles) as Asset[]).flatMap((asset) =>
  ranges.map(([days]) => {
    const path = chartPath(asset, days);
    return {
      asset,
      days,
      path,
      period: path.split('/')[3],
      title: titles[asset] + ' · ' + days + ' days',
    };
  })
);
