import { charts } from '@/lib/charts';
import { generateMetadata as meta } from '@/lib/og';
import { notFound } from 'next/navigation';
import { Join } from '@/components/Join';
import PriceChart from '@/components/PriceChart';
import Link from 'next/link';
export const dynamicParams = false;
export function generateStaticParams() {
  return charts.map(({ asset, period }) => ({ asset, period }));
}
type Props = { params: Promise<{ asset: string; period: string }> };
async function selection({ params }: Props) {
  const { asset, period } = await params;
  return charts.find((c) => c.asset === asset && c.period === period) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const { title, path, asset } = await selection(props);
  return meta({
    title,
    path,
    description:
      title +
      ' of daily Frankfurter observations. ' +
      (asset === 'ratio'
        ? 'Compare gold and silver on matching dates.'
        : 'Explore USD per troy ounce.') +
      ' Discuss the chart on Reddit.',
    image:
      (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.wallstreetsilver.app') + path + '/preview',
  });
}
export default async function Page(props: Props) {
  const { title, asset, days } = await selection(props);
  return (
    <div className="wrap reading">
      <small>Wall Street Silver · Daily reference</small>
      <h1>{title}</h1>
      <PriceChart initial={asset} period={days} />
      <p>
        This window moves with the latest observation. Download the CSV to keep the dates and values
        you see today.
      </p>
      <div className="actions">
        <Join />
        <Link href="/analytics">Live prices and futures data →</Link>
        <Link href="/learn">How to read the figures →</Link>
      </div>
    </div>
  );
}
