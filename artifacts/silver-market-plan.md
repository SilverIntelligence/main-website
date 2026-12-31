# Wall Street Silver market homepage

Give visitors a reason to return between Reddit discussions. Make it easy to answer three questions in order. What is silver quoted at? How has it moved? What would I pay for physical silver?

## 1. Put the market first (medium)

Replace the tall introductory block in [the homepage](../app/page.tsx) with a compact heading, “Silver market today”, and keep the community invitation in the header and beside the weekly question. Reorder existing content before adding feeds.

| Desktop main column (two thirds)                       | Desktop side column (one third)           |
| ------------------------------------------------------ | ----------------------------------------- |
| Silver spot in USD per troy ounce, source and UTC time | Gold spot and gold/silver ratio           |
| 30-day silver line with 7D, 30D and 1Y controls        | Weekly positioning change and report date |
| Actual first and last daily reference dates and return | Weekly question and Reddit discussion     |

Below this put the offer comparison, latest research and interview. On mobile stack silver, chart, gold and ratio, then the weekly question. Keep the Reddit link reachable without opening the menu. Preserve the first-ounce guide as a link under the quote.

Retain the navy background and IBM Plex fonts. Use silver-white tabular numbers, fine rules and a cyan price line. Reserve amber for actions. Use a sign and text for every gain or loss. Skip scrolling tickers. [TradingView](https://www.tradingview.com/symbols/XAGUSD/) shows performance across periods. [Kitco](https://www.kitco.com/charts/silver) puts units and metal value near the quote.

Reuse Spot, usePriceHistory and series. Extract the plot from PriceChart for a compact view with a full-chart link. Keep the homepage free of analytics-page hash scrolling. Show the return beside the daily chart, separate from the intraday quote. Never infer a daily return from two polling samples.

**Release check** At 375 × 812 the silver price, time and chart are visible without scrolling. At 1280 pixels the weekly question is visible alongside the chart. One history request serves all ranges. A history outage leaves spot and community links usable. Test keyboard controls, reduced motion and partial outages.

## 2. Compare two physical silver offers (medium)

[Wallstreetsilver members comparing local and online deals](https://www.reddit.com/r/Wallstreetsilver/comments/yo15wp/) raised shipping and tax as factors. This is a qualitative lead, not a demand estimate. Extend the existing premium lesson with a comparison at /tools/premium.

- For each offer enter quantity, fine troy ounces per item, item price, order shipping, tax and fees. Use one shared USD spot reference with a timestamp. Freeze it during comparison and offer an explicit refresh or manual entry.
- Divide total paid by total fine ounces. Show total cash required, cost per fine ounce and premium over spot in dollars and percent. Allow negative premiums. Reject zero weight or spot. Keep inputs in memory and out of URLs and analytics.
- Test with hypothetical $30 spot. Ten one-ounce rounds at $32 plus $15 shipping cost $33.50 per ounce, or 11.67% over spot. A $330 ten-ounce bar with no fees costs $33 per ounce, or 10% over spot. The lower sticker price per ounce loses by $5 per order.

**Release check** Both offers remain editable offline after page load. Swapping offers preserves the result. A quote refresh never changes user-entered prices.

## 3. Explain differing prices (small)

A [Wallstreetsilver discussion of spot versus futures](https://www.reddit.com/r/Wallstreetsilver/comments/1jqshj9/) suggests a useful question for the quote panel. Add “Why is my dealer showing a different price?” with four short rows for spot, daily reference, futures and dealer price. Show source, unit, timestamp and what each represents. Label CFTC positioning in contracts. It supplies no futures price here.

**Release check** A reader can identify which figure drives the premium calculator, which drives chart returns and when each was updated. Include a stale-data example. Link to original sources.

## 4. Test a private purchase worksheet (later)

A [Silverbugs spreadsheet discussion](https://www.reddit.com/r/Silverbugs/comments/1jmmfhv/) suggests tracking purchase cost, weight and premiums. First offer a blank downloadable worksheet with weighted cost per fine ounce and a worked example. Keep holdings off the server. Defer accounts, dealer feeds and stored portfolios until repeat use justifies the maintenance.

## Decide what to keep

Record two full baseline weeks before the homepage release. Compare the next two complete weeks by device, excluding release day and QA. Track full-chart opens and existing community clicks per 100 homepage visitors. Check the community result before expanding the dashboard. For the calculator count first valid two-offer comparisons per visit and compare with tool visits. Never log amounts or holdings. Review mobile accessibility and loading performance before each release.
