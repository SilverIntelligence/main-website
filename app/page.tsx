import Spot from '@/components/Spot';
import Stories from '@/components/Stories';
import Market from '@/components/Market';
export const revalidate = 3600;
import { Join } from '@/components/Join';
import { Topics, Videos } from '@/components/Library';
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
        <small>r/Wallstreetsilver</small>
        <h2>Inside the community</h2>
        <Topics />
        <div className="actions">
          <Link href="/community">New here? Start with the community guide →</Link>
        </div>
        <h2>Silver futures positioning</h2>
        <Market />
        <h2>Research</h2>
        <Stories />
        <h2>Silver market interviews</h2>
        <Videos />
        <h2>Behind the numbers</h2>
        <p>Trace the data behind a discussion or compare the prices of two metals.</p>
        <div className="actions">
          <Link href="/analytics">Calculate the gold-to-silver ratio →</Link>
          <Link href="/learn">Read the field guide →</Link>
        </div>
      </div>
    </>
  );
}
import Link from 'next/link';
