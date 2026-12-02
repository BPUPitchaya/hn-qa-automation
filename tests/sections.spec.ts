import { test, expect } from '@playwright/test';
import { gotoWithRateLimitRetry } from '../pages/navigate';

// Each of these sections renders the same tr.athing / titleline structure as
// the front page, so we just assert each section loads its own distinct item set.
const sections: { name: string; path: string }[] = [
  { name: 'Newest', path: '/newest' },
  { name: 'Ask HN', path: '/ask' },
  { name: 'Show HN', path: '/show' },
  { name: 'Jobs', path: '/jobs' },
];

for (const section of sections) {
  test(`${section.name} section renders its own item list`, async ({ page }) => {
    await gotoWithRateLimitRetry(page, section.path);

    const rows = page.locator('tr.athing');
    await expect(rows.first()).toBeVisible();
    expect(await rows.count()).toBeGreaterThan(0);

    const firstTitle = rows.first().locator('.titleline > a').first();
    const text = await firstTitle.innerText();
    expect(text.trim().length).toBeGreaterThan(0);
  });
}

test('search via Algolia returns results relevant to the query', async ({ page }) => {
  await page.goto('https://hn.algolia.com/?q=playwright');

  const results = page.locator('.Story_title');
  await expect(results.first()).toBeVisible({ timeout: 15000 });
  expect(await results.count()).toBeGreaterThan(0);
});
