import { Topics } from '@/components/Library';
import { Join } from '@/components/Join';
import { generateMetadata } from '@/lib/og';
export const metadata = generateMetadata({
  title: 'Join Wall Street Silver',
  description: 'Join Wall Street Silver · Wall Street Silver',
  path: '/community',
});
export default function Page() {
  return (
    <div className="wrap reading">
      <small>Wall Street Silver</small>
      <h1>Join Wall Street Silver</h1>
      <p>
        Start on Reddit. Choose a discussion below, read the community rules, then select Join on
        the subreddit. Introduce yourself with a question or share a source you found useful.
      </p>
      <div className="actions">
        <Join />
        <a href="https://x.com/WallStreetSilv">WSS on X ↗</a>
        <a href="https://www.youtube.com/@rWallStreetSilver/">WSS on YouTube ↗</a>
      </div>
      <h2>Find a discussion</h2>
      <Topics />
    </div>
  );
}
