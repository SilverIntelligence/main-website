'use client';

import { usePathname } from 'next/navigation';
import PriceChart from '@/components/PriceChart';
import { charts } from '@/lib/charts';

// Keep the plot mounted across asset and range changes, including Back and Forward.
export default function SharedChart() {
  const path = usePathname();
  const chart = charts.find((entry) => entry.path === path);
  if (!chart) return null;
  return (
    <div className="wrap reading" style={{ paddingBottom: 0 }}>
      <small>Wall Street Silver · Daily reference</small>
      <h1>{chart.title}</h1>
      <PriceChart selection={chart} />
    </div>
  );
}
