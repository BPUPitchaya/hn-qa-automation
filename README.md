# hn-qa-automation

[![Playwright Tests](https://github.com/<your-github-username>/hn-qa-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/<your-github-username>/hn-qa-automation/actions/workflows/playwright.yml)

End-to-end test suite for [Hacker News](https://news.ycombinator.com) (news.ycombinator.com), built with [Playwright](https://playwright.dev) and run on every push/PR via GitHub Actions.

This is a QA automation portfolio project: it tests a real, live, third-party production site rather than a local demo app, across three browser engines, with CI reporting and artifact upload.

## Why Hacker News

Hacker News is server-rendered, table-based HTML with no `data-testid` attributes — closer to what you'll actually encounter testing a legacy or server-rendered product than a modern SPA demo site built specifically for automation practice. All tests are **read-only** (no login, no posting, no voting) to stay respectful of a live site we don't control.

## What's covered

| Spec | Covers |
|---|---|
| `tests/home.spec.ts` | Front page story list, points, comment-count links, "More" pagination, primary nav |
| `tests/sections.spec.ts` | `/newest`, `/ask`, `/show`, `/jobs` section pages, and Algolia-backed HN search |
| `tests/item.spec.ts` | Navigating from a story to its item/comments page, permalinks, nested comment rendering, collapse/expand toggle |

Page objects for the front page and item page live in `pages/`.

## Running locally

```bash
npm install
npx playwright install --with-deps
npm test              # run all tests, all browsers
npm run test:headed   # watch it run in a real browser window
npm run report        # open the last HTML report
```

## CI

`.github/workflows/playwright.yml` runs the suite on push/PR to `main`, on a weekly schedule (to catch upstream markup drift even with no new commits), and on manual dispatch — as a 3-way browser matrix (Chromium, Firefox, WebKit), uploading the HTML report as a build artifact on every run, pass or fail.

## Design notes

- **No live-data assertions.** Tests assert on structure and behavior (a title renders, a link points to `item?id=`, a count is `> 0`) rather than exact point counts or specific story titles, since those change constantly on a live site.
- **Retries in CI only** (`playwright.config.ts`) to absorb normal network flakiness on an external site without masking real regressions locally.
- **Traces on first retry + screenshots on failure** for fast CI debugging without bloating storage on green runs.
