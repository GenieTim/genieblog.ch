import { chromium } from '@playwright/test';
import fs from 'fs';

if (!fs.existsSync('scratch')) {
  fs.mkdirSync('scratch', { recursive: true });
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

  // 1. Desktop Light Mode (1280 x 900)
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto('http://127.0.0.1:1313/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // State 0: Hero
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'scratch/scroll_0_hero.png' });

  // State 1: Post 1 (Idea Lightbulb sketch)
  await scrollToCenter(page, '#flow-post-0');
  await page.screenshot({ path: 'scratch/scroll_1_post0_lightbulb.png' });

  // State 2: Mid Clearing (Pause / Unobstructed flow)
  await scrollToCenter(page, '#clearing-mid');
  await page.screenshot({ path: 'scratch/scroll_2_clearing_mid.png' });

  // State 3: Post 2 (Bead-Spring Polymer sketch)
  await scrollToCenter(page, '#flow-post-1');
  await page.screenshot({ path: 'scratch/scroll_3_post1_polymer.png' });

  // Full page overview
  await page.screenshot({ path: 'scratch/scroll_fullpage_desktop.png', fullPage: true });

  // State 4: Dark Mode (Post 1 Lightbulb & Post 2 Polymer)
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await scrollToCenter(page, '#flow-post-0');
  await page.screenshot({ path: 'scratch/scroll_dark_post0.png' });

  await scrollToCenter(page, '#flow-post-1');
  await page.screenshot({ path: 'scratch/scroll_dark_post1.png' });

  // State 5: Mobile Viewport (390 x 844)
  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobilePage.goto('http://127.0.0.1:1313/', { waitUntil: 'networkidle' });
  await mobilePage.waitForTimeout(500);

  await mobilePage.evaluate(() => window.scrollTo(0, 0));
  await mobilePage.waitForTimeout(500);
  await mobilePage.screenshot({ path: 'scratch/scroll_mobile_hero.png' });

  await scrollToCenter(mobilePage, '#flow-post-0');
  await mobilePage.screenshot({ path: 'scratch/scroll_mobile_post0.png' });

  await scrollToCenter(mobilePage, '#clearing-mid');
  await mobilePage.screenshot({ path: 'scratch/scroll_mobile_clearing.png' });

  await scrollToCenter(mobilePage, '#flow-post-1');
  await mobilePage.screenshot({ path: 'scratch/scroll_mobile_post1.png' });

  await browser.close();
  console.log('Successfully captured all centered scroll screenshots!');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
