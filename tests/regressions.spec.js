import { test, expect } from '@playwright/test';

test('header stays visible while scrolling', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  const top = await page.locator('.site-header').evaluate(el => el.getBoundingClientRect().top);
  expect(top).toBe(0);
});

test('footer RSS links point to existing feeds', async ({ page, request }) => {
  for (const url of ['/', '/de/']) {
    await page.goto(url);
    const href = await page.locator('.site-footer a[title="RSS Feed"]').getAttribute('href');
    expect((await request.get(href)).status()).toBe(200);
  }
});

test('theme follows the OS until the visitor picks one', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.locator('.theme-toggle-btn').first().click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('page scripts work when storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } });
  });
  await page.goto('/');
  await page.locator('.search-trigger-btn').first().click();
  await expect(page.locator('#search-modal')).toHaveClass(/active/);
});

test('late search index does not bring back a cleared query', async ({ page }) => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/search.json', async route => { await gate; await route.continue(); });
  await page.goto('/');
  await page.locator('.search-trigger-btn').first().click();
  await page.locator('#search-modal-input').fill('latex');
  await page.keyboard.press('Escape');
  const loaded = page.waitForResponse('**/search.json');
  release();
  await (await loaded).finished();
  await page.waitForTimeout(200);
  await expect(page.locator('.search-result-item')).toHaveCount(0);
});

test('keyboard selection in search results is visible', async ({ page }) => {
  await page.goto('/');
  await page.locator('.search-trigger-btn').first().click();
  await page.locator('#search-modal-input').fill('latex');
  await expect(page.locator('.search-result-item').first()).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.search-result-item.selected')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('math elements are converted to MathJax delimiters', async ({ page }) => {
  await page.route('https://cdn.jsdelivr.net/**', route => route.abort());
  await page.goto('/blog/en/2017/calculating-eq-c-of-a-multireaction-system/');
  await expect(page.locator('.prose')).toContainText('\\(m_{ij}\\)');
  await expect(page.locator('.prose inline-math, .prose math')).toHaveCount(0);
});
