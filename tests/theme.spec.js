import { test, expect } from '@playwright/test';

test.describe('Theme & Language Switcher', () => {
  test('toggling theme switches between dark and light modes', async ({ page }) => {
    await page.goto('/');

    const html = page.locator('html');
    const initialTheme = await html.getAttribute('data-theme');

    const themeToggle = page.locator('.theme-toggle-btn').first();
    await expect(themeToggle).toBeVisible();
    await themeToggle.click();

    const newTheme = await html.getAttribute('data-theme');
    expect(newTheme).not.toBe(initialTheme);
    expect(['dark', 'light']).toContain(newTheme);

    // Toggle back
    await themeToggle.click();
    const revertedTheme = await html.getAttribute('data-theme');
    expect(revertedTheme).toBe(initialTheme);
  });

  test('switching language switches to German content and updates URL', async ({ page }) => {
    await page.goto('/');

    const deLangBtn = page.locator('.lang-switcher .lang-btn', { hasText: 'de' });
    await expect(deLangBtn).toBeVisible();
    await deLangBtn.click();

    await expect(page).toHaveURL(/\/de\//);
    await expect(page.locator('.hero-monolith-title')).toContainText('Material, Code');
    await expect(page.locator('.lead-webstudio-link')).toHaveText('Bernhard Webstudio');
  });
});
