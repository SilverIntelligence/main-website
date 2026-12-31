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

## Historical charts

The analytics page loads /api/history independently of /api/spot. Frankfurter daily USD rates are inverted to USD per troy ounce. Ratio points use matching dates only. Each range counts back 7, 30, 90, 365 or 730 calendar days from the latest observation, inclusive of the baseline. Chart values are daily references, separate from intraday quotes. Shared links use /analytics/{silver,gold,ratio}/{7d,30d,90d,1y,2y} with a server-rendered PNG at /preview under each path. Previous fragments such as /analytics#ratio-365 remain valid.

## Community measurement

Use equal full weeks on either side of deployment, excluding release day and QA traffic. In Vercel Web Analytics compare Community click events per 100 visitors by device, then filter to research paths and use research visitors for that subset. Keep header and body placements separate. Compare Chart discussion and Chart link copied counts per 100 Chart tools viewed events by asset and days. A view counts once when the tools enter the viewport for a selection. Repeat selections can count again. Use unique visitors per event for a visitor-based rate when available. Copies count successful clipboard writes only. Neither a copy nor an outbound click establishes a post or membership. Missing historical events are unknown, never zero.

## Weekly briefing

Review the linked discussion, question and editorial date in app/briefing/page.tsx each week. The price and report sections refresh independently. Check both date ranges and sources before featuring a question. Keep publication manual. Add topic links for new research in lib/reading.ts.

## Market dashboard and comparison tools

The homepage uses a single history request across ranges. Spot updates independently. Keep the homepage question aligned with the manual weekly briefing. The calculator at /tools/premium freezes one fresh quote for both offers until the visitor explicitly refreshes it or edits it. The downloaded HTML worksheet runs locally, makes no network requests and has no persistence. Print to PDF to retain a copy.

### Release measurement

Use the last two complete Monday–Sunday weeks before release and the first two complete weeks after it, excluding deployment day and QA. In Vercel Web Analytics filter to production, then split by mobile and desktop.

- For /, record visitors and Community click events by placement, then calculate clicks per 100 visitors. Compare with Full chart opened events per 100 visitors. Only the selected range in days accompanies that event. The new chart event has no pre-release baseline.
- For /tools/premium, divide Offers compared events by page views. The event fires once on the first valid pair per mounted calculator. No prices, weights or order details accompany it. Repeat visits can count again. Do not infer purchases.
- Check whether chart use coincides with falling community engagement before extending the dashboard. Compare actual device-level layout and load performance alongside click rates.

Keep the offline worksheet for now. A hosted portfolio introduces storage and account recovery for sensitive holdings. Revisit it only if repeat worksheet users request cross-device access and a privacy review supports it. Consider another feed only after confirming redistribution rights, freshness guarantees, outage behavior and a like-for-like unit and timestamp comparison. A futures feed would also need contract-month and rollover labels. Existing positioning data cannot supply that price.
