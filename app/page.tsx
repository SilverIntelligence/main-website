import Link from 'next/link';
import Dashboard from '@/components/Dashboard';
import Market from '@/components/Market';
import { Join } from '@/components/Join';
import Stories from '@/components/Stories';
import { Videos } from '@/components/Library';
export const revalidate = 3600;
export default function Home() {
  return (
    <div className="wrap front">
      <h1>Silver market today</h1>
      <Dashboard>
        <Market compact />
        <section className="question">
          <small>Community question</small>
          <h2>Which gained ground this week, silver or gold?</h2>
          <Link href="/briefing">Read the weekly briefing →</Link>
          <Join />
        </section>
      </Dashboard>
      <Link className="offerlink" href="/tools/premium">
        <div>
          <small>Physical silver · Calculator</small>
          <h2>Which offer costs less per ounce?</h2>Compare two prices with shipping, tax and fees.
        </div>
        <b>Compare offers →</b>
      </Link>
      <h2>Latest research</h2>
      <Stories />
      <h2>Featured interview</h2>
      <Videos featured />
      <div className="actions">
        <Link href="/videos">All interviews →</Link>
        <Link href="/community">Find a discussion →</Link>
      </div>
    </div>
  );
}
