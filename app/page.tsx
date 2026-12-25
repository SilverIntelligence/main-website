import Spot from '@/components/Spot';
import Stories from '@/components/Stories';
import Market from '@/components/Market';
export const revalidate = 3600;
import { Join } from '@/components/Join';
import { Videos } from '@/components/Library';
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <small>Wall Street Silver</small>
          <h1>
            The global
            <br />
            <em>silver</em> community.
          </h1>
          <p>
            Talk silver with fellow stackers, compare market research, and hear directly from the
            people who mine it.
          </p>
          <div className="actions">
            <Join />
            <Link href="/research">Explore research →</Link>
          </div>
        </div>
      </section>
      <Spot />
      <div className="wrap blockspace">
        <h2>Start here</h2>
        <div className="grid3">
          <Link href="/learn">
            <small>01 · Learn</small>
            <h3>Buying your first ounce?</h3>
            <p>Compare a dealer’s premium with the silver spot price.</p>
          </Link>
          <Link href="/research">
            <small>02 · Research</small>
            <h3>Check a market claim</h3>
            <p>Trace a headline back to the original report.</p>
          </Link>
          <Link href="/community">
            <small>03 · Community</small>
            <h3>Find a discussion</h3>
            <p>Talk coins, mines and market data on r/Wallstreetsilver.</p>
          </Link>
        </div>
        <Link className="row" href="/briefing">
          <div>
            <small>Weekly briefing</small>
            <h3>Silver’s week in context</h3>Compare both metals and check the latest futures
            reports.
          </div>
          →
        </Link>
        <h2>Latest research</h2>
        <Stories />
        <h2>Featured interview</h2>
        <Videos featured />
        <div className="actions">
          <Link href="/videos">All interviews →</Link>
        </div>
        <h2>Silver futures positioning</h2>
        <Market />
        <h2>Behind the numbers</h2>
        <p>Trace the data behind a discussion or compare the prices of two metals.</p>
        <div className="actions">
          <Link href="/analytics">Calculate the gold-to-silver ratio →</Link>
          <Link href="/learn">Read the field guide →</Link>
          <Link href="/community">Bring a question to the community →</Link>
        </div>
      </div>
    </>
  );
}
import Link from 'next/link';
