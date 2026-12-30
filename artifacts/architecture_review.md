# Wall Street Silver improvement plan

Reviewed at `0d2036a`. Start with release checks, then protect market data and publishing before touching chart internals. Each section can ship as a separate pull request. Sizes indicate relative effort.

## 1. Make CI exercise the intended site (small)

The [CI build](../.github/workflows/ci.yml) sets the old developers host while the E2E build uses the [default public host](../lib/og.ts). Both workflows use Node 20 while the README specifies 22 or 24. The [deploy workflow](../.github/workflows/deploy.yml) runs checks and prints a message. It cannot confirm that Vercel published the build.

- Use Node 24 and the same canonical configuration for both builds. Assert a representative research page's canonical and Open Graph URLs against the expected public origin. Check RSS and sitemap URLs too.
- Match the [Chromium-only configuration](../playwright.config.ts). Upload test-results on failure because the list reporter does not generate playwright-report. Verify with a deliberate failure on a branch.
- Check required status names and Vercel integration settings before consolidating duplicate builds or renaming the deployment job. Keep required checks intact.

**Done when** a wrong host fails CI, a failed browser check leaves a downloadable screenshot, and maintainers can distinguish build success from a confirmed deployment.

## 2. Catch silent market data regressions (medium)

The [smoke test](../tests/e2e/smoke.spec.ts) accepts either a table or an unavailable message. That handles real outages but would also accept a parser that rejects every report. The six current unit tests cover site, history and spot.

- Add fixed CFTC fixtures to exercise [report parsing](../lib/positions.ts). Verify net longs minus shorts, descending dates, wrong contract, duplicate dates, malformed counts and fewer than two rows.
- Separate freshness calculation from rendering and supply a fixed clock in tests. Check exactly ten days and just beyond ten days.
- Exercise the rendered table, stale warning and unavailable state independently with local fixtures. Stub the server-side data boundary so build-time fetches are covered. Keep the source link in every state.

**Done when** an always-empty response breaks the success case and all three states can be verified offline.

## 3. Make research publishing predictable (medium)

[MDX loading](../lib/mdx.ts) repeats front matter conversion for lists and individual pages. A missing title silently becomes a slug. An invalid date can throw without naming the article.

- Share one parser. Require title, description and a valid publication date for research. Preserve historical docs and blog defaults. Include file and field in validation errors.
- Check [reading links](../lib/reading.ts) for orphaned slugs and report new articles using generic prompts for editorial review. Keep the fallback available.
- Test one new article through the homepage, archive, related links, sitemap and RSS. Preserve existing article URLs.

**Done when** bad metadata fails before deployment with an actionable message and both loaders produce identical metadata for the same article.

## 4. Isolate chart navigation from refresh logic (medium)

[PriceChart](../components/PriceChart.tsx) owns hash parsing, router navigation, hourly loading, retries and rendering. Recent changes preserved mounted charts during shared navigation. Protect that behavior first.

- Extend [chart tests](../tests/e2e/charts.spec.ts) where needed to count history requests across asset changes, range changes and browser back navigation. Include legacy hash links.
- Extract a pure selection parser and a history hook that owns refresh, timeout and retry cleanup. Keep shared selection URL-driven and preserve the existing mounted component boundary.
- Verify a failed refresh preserves the last good series with a visible warning and that retry restores fresh data.

**Done when** changing selection causes no extra history fetch, old links still work and retries leave one refresh timer. Defer a broader chart rewrite.

## 5. Retire the unused contact path (small)

The [contact page](../app/contact/page.tsx) uses email directly. The unreferenced ContactForm calls a server action backed by a placeholder provider in [email.ts](../lib/email.ts).

Confirm direct email remains the intended workflow. If so, remove the form, action and their unused email and rate-limit helpers together. Check configuration examples and contributor instructions for obsolete setup steps.

**Done when** the contact link works without provider configuration, no references remain and typecheck and build pass.

## Release checks

Run typecheck, lint, formatting, unit tests, production build and Chromium tests for each implementation PR. Review desktop and mobile layouts for visible changes. Keep weekly briefing publication manual. Use the [existing measurement guidance](../README.md#community-measurement) for changes to chart or community interactions.
