const readings: Record<
  string,
  { topic: string; question: string; chart: string; interview: string }
> = {
  'reading-silver-positions': {
    topic: 'Futures',
    question: 'Which changed more in the latest report, longs or shorts?',
    chart: '/analytics#positions',
    interview: 'markets',
  },
  'market-data': {
    topic: 'Market data',
    question: 'Did the price move before or after the report came out?',
    chart: '/analytics/silver/30d',
    interview: 'markets',
  },
  '2025-11-17-silver-market-overview': {
    topic: 'Supply and demand',
    question: 'Which mine production estimate would you check against the latest report?',
    chart: '/analytics/silver/2y',
    interview: 'mining',
  },
};
export function reading(slug: string) {
  return (
    readings[slug] ?? {
      topic: 'Research',
      question: 'Which finding would you check first?',
      chart: '/analytics',
      interview: 'markets',
    }
  );
}

export function checkReadings(slugs: string[]) {
  const orphans = Object.keys(readings).filter((key) => !slugs.includes(key));
  if (orphans.length)
    throw new Error('lib/reading.ts references missing research: ' + orphans.join(', '));
  const generic = slugs.filter((slug) => !Object.hasOwn(readings, slug));
  if (generic.length)
    console.warn('Review generic research prompts in lib/reading.ts: ' + generic.join(', '));
}
