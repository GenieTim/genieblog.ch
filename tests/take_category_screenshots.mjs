import { chromium } from '@playwright/test';
import fs from 'fs';

if (!fs.existsSync('scratch/category_review')) {
  fs.mkdirSync('scratch/category_review', { recursive: true });
}

async function scrollToCenter(p, selector) {
  const el = p.locator(selector);
  if (await el.count() > 0) {
    const box = await el.boundingBox();
    if (box) {
      const viewportHeight = p.viewportSize().height;
      const scrollY = await p.evaluate(() => window.scrollY);
      const targetY = scrollY + box.y + (box.height / 2) - (viewportHeight / 2);
      await p.evaluate((y) => window.scrollTo({ top: Math.max(0, y), behavior: 'instant' }), targetY);
      await p.waitForTimeout(600);
    }
  }
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });

  // 1. Category: LaTeX (Desktop Light Mode 1280 x 900)
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto('http://127.0.0.1:1313/categories/latex/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  // Top Hero view (scrollY = 0)
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/category_review/01_latex_desktop_hero.png' });

  // Post 0 centered
  await scrollToCenter(page, '#flow-post-0');
  await page.screenshot({ path: 'scratch/category_review/02_latex_desktop_post0.png' });

  // Clearing mid centered
  await scrollToCenter(page, '#clearing-2');
  await page.screenshot({ path: 'scratch/category_review/03_latex_desktop_clearing.png' });

  // Full Page view
  await page.screenshot({ path: 'scratch/category_review/04_latex_desktop_fullpage.png', fullPage: true });

  // Dark Mode view
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/category_review/05_latex_dark_hero.png' });

  // 2. Mobile Viewport (390 x 844)
  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobilePage.goto('http://127.0.0.1:1313/categories/latex/', { waitUntil: 'networkidle' });
  await mobilePage.waitForTimeout(800);

  // Mobile Top Hero view
  await mobilePage.evaluate(() => window.scrollTo(0, 0));
  await mobilePage.waitForTimeout(600);
  await mobilePage.screenshot({ path: 'scratch/category_review/06_latex_mobile_hero.png' });

  // Mobile Post 0 view
  await scrollToCenter(mobilePage, '#flow-post-0');
  await mobilePage.screenshot({ path: 'scratch/category_review/07_latex_mobile_post0.png' });

  // Mobile Fullpage
  await mobilePage.screenshot({ path: 'scratch/category_review/08_latex_mobile_fullpage.png', fullPage: true });

  // 3. Category: Chemistry (Desktop Light Mode)
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.goto('http://127.0.0.1:1313/categories/chemistry/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/category_review/09_chemistry_desktop_hero.png' });

  // 4. Category: JavaScript (Desktop Light Mode)
  await page.goto('http://127.0.0.1:1313/categories/javascript/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/category_review/10_javascript_desktop_hero.png' });

  await browser.close();
  console.log('Successfully captured all category review screenshots!');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
