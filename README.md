# hn-qa-automation

[![Playwright Tests](https://github.com/BPUPitchaya/hn-qa-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/BPUPitchaya/hn-qa-automation/actions/workflows/playwright.yml)

End-to-end test suite for [Hacker News](https://news.ycombinator.com) (news.ycombinator.com), built with [Playwright](https://playwright.dev) and run on every push/PR via GitHub Actions.

This is a QA automation portfolio project: it tests a real, live, third-party production site rather than a local demo app, across three browser engines, with CI reporting and artifact upload.

## Why Hacker News

Hacker News is server-rendered, table-based HTML with no `data-testid` attributes — closer to what you'll actually encounter testing a legacy or server-rendered product than a modern SPA demo site built specifically for automation practice. All tests are **read-only** (no login, no posting, no voting) to stay respectful of a live site we don't control.

## What's covered

| Spec                     | Covers                                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `tests/home.spec.ts`     | Front page story list, points, comment-count links, "More" pagination, primary nav                              |
| `tests/sections.spec.ts` | `/newest`, `/ask`, `/show`, `/jobs` section pages, and Algolia-backed HN search                                 |
| `tests/item.spec.ts`     | Navigating from a story to its item/comments page, permalinks, nested comment rendering, collapse/expand toggle |
| `tests/a11y.spec.ts`     | Baseline accessibility scan (axe-core, WCAG 2.0/2.1 A+AA) on the front page, `/newest`, and an item page        |

Page objects for the front page and item page live in `pages/`.

## Running locally

```bash
npm install
npx playwright install --with-deps
npm test              # run all tests, all browsers
npm run test:headed   # watch it run in a real browser window
npm run report        # open the last HTML report
npm run lint           # eslint (including eslint-plugin-playwright rules)
npm run format         # prettier --write
npm run format:check   # prettier --check (used in CI)
```

Copy `.env.example` to `.env` and set `BASE_URL` to point the suite at a different host (e.g. a staging mirror) instead of `https://news.ycombinator.com`.

## CI

`.github/workflows/playwright.yml` runs on push/PR to `main`, on a weekly schedule (to catch upstream markup drift even with no new commits), and on manual dispatch. A `lint` job runs ESLint and Prettier first; a `test` job then runs a 4-way browser matrix (Chromium, Firefox, WebKit, Mobile Chrome), uploading the HTML report as a build artifact on every run, pass or fail.

## Design notes

- **No live-data assertions.** Tests assert on structure and behavior (a title renders, a link points to `item?id=`, a count is `> 0`) rather than exact point counts or specific story titles, since those change constantly on a live site.
- **Retries in CI only** (`playwright.config.ts`) to absorb normal network flakiness on an external site without masking real regressions locally.
- **Traces on first retry + screenshots on failure** for fast CI debugging without bloating storage on green runs.
- **CI runs fully serial, not parallel.** HN throttles per-IP with its own "Sorry, we're not able to serve your requests this quickly" page. The first CI run hit this under the default parallel-worker config, since several tests hit HN simultaneously from the same shared GitHub Actions runner IP. Fixed by forcing `workers: 1` / `fullyParallel: false` in CI (see `playwright.config.ts`), plus a shared `gotoWithRateLimitRetry` helper (`pages/navigate.ts`) that detects that specific page and retries with backoff as defense-in-depth. Local runs stay parallel since a developer's own IP doesn't trip the same limit.
- **Accessibility testing against a known-imperfect baseline.** `tests/a11y.spec.ts` runs axe-core against HN's real markup, which has a handful of stable, confirmed violations (insufficient color contrast on gray rank/subtext, a couple of unlabeled icon-only links, the comment collapse toggle living inside an `aria-hidden` ancestor). Since this is a site we don't own and can't patch, the test tracks those known rule IDs in a `KNOWN_VIOLATION_RULES` allowlist and only fails on a violation outside that set — so a real new regression (or a fix upstream) still gets caught, instead of the suite either permanently failing or silently skipping a11y checks altogether.
