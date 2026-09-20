import { test, expect } from '@playwright/test';

test.describe('Homepage, Navigation & About Section', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('header logo displays brand without ETH ZRH badge', async ({ page }) => {
    const logoGroup = page.locator('.logo-text-group');
    await expect(logoGroup).toBeVisible();
    await expect(logoGroup).toContainText(/genieblog\.ch/i);
    await expect(logoGroup).not.toContainText('ETH ZRH');
  });

  test('intro text links directly to Bernhard Webstudio', async ({ page }) => {
    const studioLink = page.locator('.lead-webstudio-link');
    await expect(studioLink).toBeVisible();
    await expect(studioLink).toHaveText('Bernhard Webstudio');
    await expect(studioLink).toHaveAttribute('href', 'https://www.bernhard-webstudio.ch');
    await expect(studioLink).toHaveAttribute('target', '_blank');
  });

  test('hero actions contain exactly 2 buttons (Blog and About), no third Webstudio button', async ({ page }) => {
    const heroButtons = page.locator('.hero-monolith-actions a');
    await expect(heroButtons).toHaveCount(2);

    const firstBtn = heroButtons.nth(0);
    await expect(firstBtn).toHaveText(/Read the Blog/);

    const secondBtn = heroButtons.nth(1);
    await expect(secondBtn).toHaveText(/About Me/);
    await expect(secondBtn).toHaveAttribute('href', '#about');
  });

  test('About section is present on homepage with bio, degrees, and contact info', async ({ page }) => {
    const aboutSection = page.locator('#about');
    await expect(aboutSection).toBeVisible();

    // Verify bio content
    await expect(aboutSection).toContainText('Tim Bernhard');
    await expect(aboutSection).toContainText('Bernhard Webstudio');
    await expect(aboutSection).toContainText('ETH Zürich');
    await expect(aboutSection).toContainText('Chemical Engineering');
    await expect(aboutSection).toContainText('Computational Science');

    // Verify contact links
    const emailLink = aboutSection.locator('a[href^="mailto:"]');
    await expect(emailLink).toBeVisible();
    await expect(emailLink).toHaveAttribute('href', 'mailto:tim@bernhard-webstudio.ch');

    const phoneLink = aboutSection.locator('a[href^="tel:"]');
    await expect(phoneLink).toBeVisible();

    const githubLink = aboutSection.locator('a[href*="github.com/genietim"]');
    await expect(githubLink).toBeVisible();

    const linkedinLink = aboutSection.locator('a[href*="linkedin.com"]');
    await expect(linkedinLink).toBeVisible();
  });

  test('navbar About link targets #about anchor', async ({ page }) => {
    const mobileToggle = page.locator('#mobile-nav-toggle');
    if (await mobileToggle.isVisible()) {
      await mobileToggle.click();
    }
    const aboutNavLink = page.locator('.main-nav a', { hasText: 'About' });
    await expect(aboutNavLink).toBeVisible();
    await expect(aboutNavLink).toHaveAttribute('href', /#about/);
  });

  test('standalone about URL redirects to homepage #about', async ({ page }) => {
    await page.goto('/pages/en/about/');
    // Verify it ends up on homepage with #about anchor
    await page.waitForURL(/#about/, { timeout: 5000 });
    expect(page.url()).toContain('#about');
  });
});
