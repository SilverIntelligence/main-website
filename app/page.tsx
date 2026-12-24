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
      <div className="wrap blockspace">
        <small>r/Wallstreetsilver</small>
        <h2>Inside the community</h2>
        <Topics />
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
