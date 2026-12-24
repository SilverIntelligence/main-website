'use client';
import { track } from '@vercel/analytics';
export function Join({ short = false }) {
  return (
    <a
      className="join"
      href="https://www.reddit.com/r/Wallstreetsilver/"
      onClick={() =>
        track('Community click', { path: location.pathname, placement: short ? 'header' : 'body' })
      }
    >
      {short ? 'Join community' : 'Join the community'} <span aria-hidden>↗</span>
    </a>
  );
}
