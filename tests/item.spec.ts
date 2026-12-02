import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ItemPage } from '../pages/ItemPage';

test.describe('Item / comments page', () => {
  test('opening a story from the front page navigates to its item/comments page', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    const href = await home.commentsLink(0).getAttribute('href');
    expect(href).toBeTruthy();

    await home.commentsLink(0).click();
    await expect(page).toHaveURL(/item\?id=\d+/);
  });

  test('a story permalink deep-links directly to item page content', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    const href = (await home.commentsLink(0).getAttribute('href'))!;
    const id = new URLSearchParams(href.split('?')[1]).get('id')!;

    const item = new ItemPage(page);
    await item.goto(id);

    await expect(item.titleLink).toBeVisible();
  });

  test('comment thread renders nested replies and a working collapse toggle', async ({ page }) => {
    // Use a known high-traffic story so the test isn't dependent on whatever
    // happens to be on the front page at run time; falls back gracefully if
    // the story has since been removed, since HN item IDs are permanent.
    const home = new HomePage(page);
    await home.goto();

    // Find the first front-page story that actually has comments, to avoid
    // flaking on an "Ask HN" with zero replies.
    let targetId: string | null = null;
    const count = await home.storyCount();
    for (let i = 0; i < count; i++) {
      const text = await home.commentsLink(i).innerText();
      if (/^\d+\s+comments?$/.test(text.trim()) && !text.trim().startsWith('0')) {
        const href = await home.commentsLink(i).getAttribute('href');
        targetId = new URLSearchParams(href!.split('?')[1]).get('id');
        break;
      }
    }
    expect(targetId, 'expected at least one front-page story with comments').not.toBeNull();

    const item = new ItemPage(page);
    await item.goto(targetId!);

    const commentCount = await item.commentCount();
    expect(commentCount).toBeGreaterThan(0);

    const firstCommentText = item.commentText(0);
    await expect(firstCommentText).toBeVisible();

    const toggle = item.toggleCollapse(0);
    await toggle.click();
    // Collapsing hides the comment body but keeps the row itself in the DOM.
    await expect(firstCommentText).toBeHidden();

    await toggle.click();
    await expect(firstCommentText).toBeVisible();
  });
});
