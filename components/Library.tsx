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
export function Videos() {
  return (
    <>
      {[
        ['3Oj0_FsloOM', 'Chris Marcus on silver markets', 'Arcadia Economics'],
        ['VKmKXt7U_x0', 'David Stein on running a silver producer', 'Kuya Silver'],
      ].map(([id, title, company]) => (
        <a className="row" key={id} href={'https://www.youtube.com/watch?v=' + id}>
          <span>▶</span>
          <div>
            <small>{company}</small>
            <h3>{title}</h3>
          </div>
          ↗
        </a>
      ))}
    </>
  );
}
