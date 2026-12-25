import { chromium } from '@playwright/test';
import fs from 'fs';

if (!fs.existsSync('scratch')) {
  fs.mkdirSync('scratch', { recursive: true });
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });

  // 1. Desktop Light Mode (1280 x 900)
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  // Post without image -> Lightbulb sketch
  await page.goto('http://127.0.0.1:1313/blog/en/2026/some-ideas-for-papers-i-never-wrote/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/single_post_lightbulb_desktop.png' });

  // Scrolled down into prose
  await page.evaluate(() => window.scrollTo({ top: 750, behavior: 'instant' }));
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/single_post_prose_scrolled.png' });

  // Scrolled down to post navigation at bottom
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/single_post_nav_bottom.png' });

  // Desktop Dark Mode
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/single_post_lightbulb_dark.png' });

  // Reset to light mode
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  });

  // Post without image -> Category fallback Chart sketch
  await page.goto('http://127.0.0.1:1313/blog/en/2020/barplot-with-broken-axis-in-r/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/single_post_category_chart_desktop.png' });

  // Post with featured image -> Frame interaction
  await page.goto('http://127.0.0.1:1313/blog/en/2015/cubietruck-lubuntu-tastaturlayout/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/single_post_with_image_desktop.png' });

  // Taxonomy Category Page
  await page.goto('http://127.0.0.1:1313/categories/latex/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/taxonomy_category_latex.png' });

  // Standalone Page (Imprint)
  await page.goto('http://127.0.0.1:1313/pages/en/imprint/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'scratch/page_imprint_desktop.png' });

  // 2. Mobile Viewport (390 x 844)
  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobilePage.goto('http://127.0.0.1:1313/blog/en/2026/some-ideas-for-papers-i-never-wrote/', { waitUntil: 'networkidle' });
  await mobilePage.waitForTimeout(800);

  // Top header with sketch
  await mobilePage.evaluate(() => window.scrollTo(0, 0));
  await mobilePage.waitForTimeout(600);
  await mobilePage.screenshot({ path: 'scratch/single_post_mobile_top.png' });

  // Mobile scrolled down into prose
  await mobilePage.evaluate(() => window.scrollTo({ top: 650, behavior: 'instant' }));
  await mobilePage.waitForTimeout(600);
  await mobilePage.screenshot({ path: 'scratch/single_post_mobile_prose.png' });

  await browser.close();
  console.log('Successfully captured all single post test screenshots with correct URLs!');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
