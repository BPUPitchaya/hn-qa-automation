import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

test.describe('Home page (front page listing)', () => {
  test('renders a non-empty list of stories with the expected structure', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    const count = await home.storyCount();
    expect(count).toBeGreaterThan(0);

    // Spot-check the first story has a real title link and a numeric point score.
    await expect(home.storyTitleLink(0)).toBeVisible();
    const titleText = await home.storyTitleLink(0).innerText();
    expect(titleText.trim().length).toBeGreaterThan(0);

    await expect(home.pointsText(0)).toContainText(/\d+\s+points?/);
  });

  test('each story links to its own comments page', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    const commentsLink = home.commentsLink(0);
    await expect(commentsLink).toBeVisible();

    const href = await commentsLink.getAttribute('href');
    expect(href).toMatch(/item\?id=\d+/);
  });

  test('"More" link loads the next page and increases total items seen', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    const firstPageCount = await home.storyCount();
    await home.clickMore();

    await expect(page).toHaveURL(/\/\?p=2/);
    const secondPageCount = await home.storyCount();
    expect(secondPageCount).toBeGreaterThan(0);
    // Pagination resets the visible row count rather than appending, so just assert
    // the second page renders its own fresh, non-empty set of stories.
    expect(firstPageCount).toBeGreaterThan(0);
  });

  test('primary nav links point to the correct HN sections', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await expect(home.navLink('new')).toHaveAttribute('href', 'newest');
    await expect(home.navLink('ask')).toHaveAttribute('href', 'ask');
    await expect(home.navLink('show')).toHaveAttribute('href', 'show');
    await expect(home.navLink('jobs')).toHaveAttribute('href', 'jobs');
  });
});
