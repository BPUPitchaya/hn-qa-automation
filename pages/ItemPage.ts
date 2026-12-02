import { Page, Locator } from '@playwright/test';
import { gotoWithRateLimitRetry } from './navigate';

export class ItemPage {
  readonly page: Page;
  readonly commentTree: Locator;
  readonly commentRows: Locator;
  readonly titleLink: Locator;
  readonly commentForm: Locator;
  readonly commentTextbox: Locator;

  constructor(page: Page) {
    this.page = page;
    this.commentTree = page.locator('table.comment-tree');
    this.commentRows = page.locator('tr.athing.comtr');
    this.titleLink = page.locator('.titleline > a').first();
    this.commentForm = page.locator('form').filter({ has: page.locator('textarea') });
    this.commentTextbox = page.locator('textarea[name="text"]');
  }

  async goto(id: string) {
    await gotoWithRateLimitRetry(this.page, `/item?id=${id}`);
  }

  async commentCount(): Promise<number> {
    return this.commentRows.count();
  }

  toggleCollapse(index: number): Locator {
    return this.commentRows.nth(index).locator('.togg');
  }

  commentText(index: number): Locator {
    return this.commentRows.nth(index).locator('.commtext');
  }

  replyLink(index: number): Locator {
    return this.commentRows.nth(index).locator('a', { hasText: 'reply' });
  }
}
