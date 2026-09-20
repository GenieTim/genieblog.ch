import { test, expect } from '@playwright/test';

test.describe('Search Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('opens search modal via search button click', async ({ page }) => {
    const searchBtn = page.locator('.search-trigger-btn').first();
    await expect(searchBtn).toBeVisible();
    await searchBtn.click();

    const searchModal = page.locator('#search-modal');
    await expect(searchModal).toHaveClass(/active/);

    const searchInput = page.locator('#search-modal-input');
    await expect(searchInput).toBeVisible();
    await expect(searchInput).toBeFocused();

    // Verify search icon is properly sized (not overflowing/giant)
    const searchIcon = page.locator('.search-dialog-icon');
    await expect(searchIcon).toBeVisible();
    const box = await searchIcon.boundingBox();
    expect(box).not.toBeNull();
    expect(box.width).toBeLessThanOrEqual(24);
    expect(box.height).toBeLessThanOrEqual(24);
  });

  test('opens search modal via slash (/) key and closes with Escape', async ({ page }) => {
    await page.keyboard.press('/');
    const searchModal = page.locator('#search-modal');
    await expect(searchModal).toHaveClass(/active/);

    await page.keyboard.press('Escape');
    await expect(searchModal).not.toHaveClass(/active/);
  });

  test('closes search modal via close button', async ({ page }) => {
    await page.locator('.search-trigger-btn').first().click();
    const searchModal = page.locator('#search-modal');
    await expect(searchModal).toHaveClass(/active/);

    const closeBtn = page.locator('#search-close-btn');
    await closeBtn.click();
    await expect(searchModal).not.toHaveClass(/active/);
  });

  test('typing a query returns matching articles with highlighted terms and clean snippets', async ({ page }) => {
    await page.locator('.search-trigger-btn').first().click();
    const searchInput = page.locator('#search-modal-input');
    await searchInput.fill('latex');

    // Wait for search results
    const results = page.locator('.search-result-item');
    await expect(results.first()).toBeVisible({ timeout: 5000 });

    const count = await results.count();
    expect(count).toBeGreaterThan(0);

    // Verify title and snippet content
    const firstTitle = await results.first().locator('.search-result-title').textContent();
    expect(firstTitle?.toLowerCase()).toContain('latex');

    // Verify snippet has clean text (no raw HTML entities like &rsquo; or &amp;)
    const snippetHtml = await results.first().locator('.search-result-snippet').innerHTML();
    expect(snippetHtml).not.toContain('&rsquo;');
    expect(snippetHtml).not.toContain('&ldquo;');

    // Verify highlighted marks are present
    const marks = page.locator('.search-result-item mark');
    await expect(marks.first()).toBeVisible();
  });

  test('clicking a search result navigates to the post', async ({ page }) => {
    await page.locator('.search-trigger-btn').first().click();
    const searchInput = page.locator('#search-modal-input');
    await searchInput.fill('citeauthors');

    const firstResult = page.locator('.search-result-item').first();
    await expect(firstResult).toBeVisible({ timeout: 5000 });

    await firstResult.click();
    await expect(page).toHaveURL(/citeauthors/);
    await expect(page.locator('h1')).toContainText('Citeauthors');
  });

  test('searching for nonexistent term shows empty state message', async ({ page }) => {
    await page.locator('.search-trigger-btn').first().click();
    const searchInput = page.locator('#search-modal-input');
    await searchInput.fill('zyxwvu987654randomnonsense');

    const emptyMessage = page.locator('#search-results');
    await expect(emptyMessage).toContainText('No articles found matching');
  });

  test('German search works correctly on /de/', async ({ page }) => {
    await page.goto('/de/');
    await page.locator('.search-trigger-btn').first().click();
    const searchInput = page.locator('#search-modal-input');
    await searchInput.fill('material');

    const results = page.locator('.search-result-item');
    await expect(results.first()).toBeVisible({ timeout: 5000 });
    const count = await results.count();
    expect(count).toBeGreaterThan(0);
  });
});
