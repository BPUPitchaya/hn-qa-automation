import { Page, Locator } from '@playwright/test';
import { gotoWithRateLimitRetry } from './navigate';

export class HomePage {
  readonly page: Page;
  readonly storyRows: Locator;
  readonly moreLink: Locator;
  readonly navLinks: Locator;

  constructor(page: Page) {
    this.page = page;
    // Each story is a <tr class="athing">; HN pairs it with a subtext <tr> right after it.
    this.storyRows = page.locator('tr.athing');
    this.moreLink = page.locator('a.morelink');
    this.navLinks = page.locator('span.pagetop a');
  }

  async goto() {
    await gotoWithRateLimitRetry(this.page, '/');
  }

  async storyCount(): Promise<number> {
    return this.storyRows.count();
  }

  storyTitleLink(index: number): Locator {
    return this.storyRows.nth(index).locator('.titleline > a').first();
  }

  // The rank/points/comments live in the subtext row directly below the athing row.
  subtextRow(index: number): Locator {
    return this.storyRows.nth(index).locator('xpath=following-sibling::tr[1]');
  }

  commentsLink(index: number): Locator {
    return this.subtextRow(index).locator('a', { hasText: /comment/ });
  }

  pointsText(index: number): Locator {
    return this.subtextRow(index).locator('.score');
  }

  async clickMore() {
    const href = await this.moreLink.getAttribute('href');
    await gotoWithRateLimitRetry(this.page, href!);
  }

  navLink(name: string): Locator {
    return this.navLinks.getByText(name, { exact: true });
  }
}
