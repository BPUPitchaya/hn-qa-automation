import { Page } from '@playwright/test';

const RATE_LIMIT_TEXT = "Sorry, we're not able to serve your requests this quickly";

/**
 * Navigates to `url` and recovers if HN serves its own per-IP rate-limit
 * page instead of the real content. Shared CI runner IPs can trip this even
 * under light, serial load.
 */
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
