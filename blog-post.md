# What I Learned Building E2E Tests for Hacker News (a Site With No Test IDs)

Most QA automation portfolio projects test a demo app — something like a sample TodoMVC or a practice site built specifically so beginners have something clean to click on. Those are fine for learning Playwright's API, but they don't teach you much about testing software you actually encounter in a job: legacy pages, server-rendered HTML, and markup nobody added `data-testid` attributes to because it was written in 2007 and never touched since.

So instead I pointed Playwright at [Hacker News](https://news.ycombinator.com) — a real, live, production site I don't control, can't modify, and have to treat carefully. The constraint was simple: tests had to be entirely read-only. No login, no posting, no voting. Just verifying that the pages render what they're supposed to render.

That constraint, plus the total absence of test hooks, ended up teaching more about real-world QA than a clean SPA ever would.

## Why pick a site you don't control

Hacker News is table-based HTML. No `data-testid`, no `aria-label` conveniences, no component boundaries to hook into. Every element has to be found through its structural position — a `<tr class="athing">` here, a sibling row there. This is a much better simulation of the kind of legacy internal tool or server-rendered product you'll actually be asked to test in a real job than a demo site that was built _for_ automation practice in the first place.

The read-only constraint matters too, and not just ethically. It forces a specific kind of test design: you can never assert on the one true state of the page, because you're not allowed to put the page into a state. You only get to observe whatever's there right now.

## The core design decision: assert structure, not content

Live data changes constantly. A story's point count ten minutes from now is not the point count it has right now. If your test hardcodes an expected value, it will pass once and fail forever after. The fix is to assert on shape instead of value — that something exists, that it matches a pattern, that a count is non-zero — instead of asserting what the specific value is.

In practice, that looks like this:

```ts
await expect(home.storyTitleLink(0)).toBeVisible();
const titleText = await home.storyTitleLink(0).innerText();
expect(titleText.trim().length).toBeGreaterThan(0);

await expect(home.pointsText(0)).toContainText(/\d+\s+points?/);
```

Not "the first story is called X." Just: there is a title, it has text, and the points field matches the shape `<number> points`. The comments link gets the same treatment — not a specific item ID, but a pattern:

```ts
const href = await commentsLink.getAttribute('href');
expect(href).toMatch(/item\?id=\d+/);
```

This one rule — assert shape, not value — is probably the single most transferable idea in the whole project. It applies to almost any test against data you don't control: APIs with live timestamps, dashboards with real metrics, anything with a "last updated" field.

## The problem nobody warns you about: you will get rate-limited

Here's the thing that actually broke CI, not in theory but in an actual failed run: Hacker News throttles aggressively per IP. It serves back a page that says "Sorry, we're not able to serve your requests this quickly" instead of your content. GitHub Actions runners share IP ranges, and under the default parallel worker config, several tests hit HN simultaneously from the same IP and tripped the limit almost immediately.

The fix had two parts. First, force CI to run fully serial:

```ts
fullyParallel: process.env.CI ? false : true,
retries: process.env.CI ? 2 : 0,
workers: process.env.CI ? 1 : undefined,
```

Local development stays parallel, since a developer's own residential IP doesn't trip the same limit the way a shared CI runner does. Second, as defense-in-depth, a shared navigation helper detects that specific rate-limit page and retries with backoff:

```ts
export async function gotoWithRateLimitRetry(
  page: Page,
  url: string,
  maxAttempts = 4,
): Promise<void> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    await page.goto(url);
    const limited = await page.getByText(RATE_LIMIT_TEXT).count();
    if (limited === 0) return;
    if (attempt === maxAttempts) {
      throw new Error(`HN rate-limited this IP after ${maxAttempts} attempts navigating to ${url}`);
    }
    await page.waitForTimeout(attempt * 3000);
  }
}
```

The lesson generalizes past Hacker News: a flaky CI failure is not always your test logic's fault. Sometimes it's infrastructure you don't own doing something reasonable from its own point of view (protecting itself from load) that happens to break your assumptions about what "local-equivalent" means.

## Page objects without test IDs

The page object pattern isn't novel, but doing it without IDs forces you to centralize fragile selectors in exactly one place instead of scattering them across spec files. `HomePage` and `ItemPage` each wrap the structural quirks once:

```ts
// Each story is a <tr class="athing">; HN pairs it with a subtext <tr> right after it.
this.storyRows = page.locator('tr.athing');
...
subtextRow(index: number): Locator {
  return this.storyRows.nth(index).locator('xpath=following-sibling::tr[1]');
}
```

That sibling-row traversal is ugly, and it's exactly the kind of thing you don't want duplicated six times across spec files. If HN ever restructures its markup, there's one place to fix it, not six.

The tradeoff is real: structural selectors are more brittle than ID-based ones. But on a site you don't own, structural selectors are the only option you have — so the right response isn't to wish for better selectors, it's to isolate the brittleness behind an interface.

## What this generalizes to

None of this is specific to Hacker News. The same four ideas — assert shape not value, expect and handle rate limiting or throttling from infra you don't control, centralize structural selectors in page objects, keep tests read-only when you don't own the target — apply directly to testing a legacy internal admin tool, a WordPress site, a Rails app with server-rendered views, or basically anything built before anyone thought about automated testing.

I'm not sure yet whether this is worth turning into something more packaged — a starter kit or scaffold generator for exactly this situation. But if "legacy site, no test IDs, can't touch the source" is a problem you deal with at work, I'd like to hear about it.

---

_The full suite — specs, page objects, and the CI config referenced above — is open source: [github.com/BPUPitchaya/hn-qa-automation](https://github.com/BPUPitchaya/hn-qa-automation)._
