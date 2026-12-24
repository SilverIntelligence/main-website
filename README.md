# Wall Street Silver

Community, interviews and silver research for [Wall Street Silver](https://www.wallstreetsilver.app/). The main action sends visitors to r/Wallstreetsilver. Vercel Analytics records outbound join clicks by path and placement. Membership is managed on Reddit.

## Development

Use Node 22 or 24. Run `npm ci`, then `npm run dev`. No market credentials are required. Leave NEXT_PUBLIC_SITE_URL unset to use the production canonical host.

## Publishing

- Add a trusted MDX file to `content/research`. The filename becomes the slug. Include a title, description and ISO publication date in YAML front matter. Begin sections with level two headings. The article template supplies the page heading and community invitation.
- The homepage, archive, related articles, sitemap and RSS feed discover research on build. Check all five in a preview. Keep historical slugs stable.
- Update interview IDs and guest labels in `components/Library.tsx`. Check YouTube embedding and the direct watch link separately.
- The CFTC legacy futures-only dataset supplies silver contract 084691. The homepage and analytics page revalidate hourly on request. Reports older than ten days are flagged. Missing or invalid responses show the source link. Gold API supplies USD spot prices via /api/spot. Visible pages refresh every 30 seconds. The ratio accepts manual input or paired quotes no more than two minutes old and one minute apart.
- Developer documents and the launch post are historical. Contact uses a direct email link.

## Verification

Install Chromium with `npx playwright install chromium`. Run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`, then `npm test`. Playwright starts the production server on port 3000. Review the mobile and desktop captures in test-results. Automated accessibility checks cover sitemap pages and supplement keyboard and visual review.

Push to a feature branch for a Vercel preview. Production follows main.
