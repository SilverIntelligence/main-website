import Link from 'next/link';
import { Player } from './Player';
export function Topics() {
  return (
    <div className="grid3">
      {[
        ['Stacking', 'Compare coins, bars and premiums with other collectors.', 'stacking'],
        [
          'Due diligence',
          'Check the sources behind market claims and share your own analysis.',
          'due diligence',
        ],
        ['Mining', 'Follow producers, projects and reports from the mines.', 'mining'],
      ].map(([name, description, q], i) => (
        <a
          key={q}
          href={
            'https://www.reddit.com/r/Wallstreetsilver/search/?restrict_sr=1&q=' +
            encodeURIComponent(q)
          }
        >
          <small>0{i + 1} ↗</small>
          <h3>{name}</h3>
          <p>{description}</p>
        </a>
      ))}
    </div>
  );
}
export function Videos({ featured = false } = {}) {
  return (
    <div className="films">
      {[
        ['3Oj0_FsloOM', 'Chris Marcus on silver markets', 'Arcadia Economics'],
        ['VKmKXt7U_x0', 'David Stein on running a silver producer', 'Kuya Silver'],
      ]
        .slice(0, featured ? 1 : 2)
        .map(([id, title, company], index) => (
          <article key={id} id={index === 0 ? 'markets' : 'mining'}>
            <Player id={id} title={title} />
            <a className="row" href={'https://www.youtube.com/watch?v=' + id}>
              <div>
                <small>
                  {index === 0 ? 'Markets' : 'Mining'} · {company}
                </small>
                <h3>{title}</h3>
              </div>
              ↗
            </a>
            <Link
              className="row"
              href={
                index === 0
                  ? '/research/market-data'
                  : '/research/2025-11-17-silver-market-overview'
              }
            >
              {index === 0 ? 'Check a market claim' : 'Read the supply overview'} →
            </Link>
          </article>
        ))}
    </div>
  );
}
