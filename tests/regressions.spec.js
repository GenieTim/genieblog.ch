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

test('flow line follows posts that move when lazy images load', async ({ page }) => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/assets/images/**', async route => { await gate; await route.continue(); });
  await page.goto('/blog/page/2/', { waitUntil: 'domcontentloaded' });

  const card = page.locator('.flow-post-entry .flow-image-card').last();
  // The drawing is complete once the post is in the center of the viewport
  const center = () => card.evaluate(el => el.closest('.flow-post-entry').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await center();
  const heightBefore = (await card.boundingBox()).height;
  release();
  await expect.poll(async () => (await card.boundingBox()).height).not.toBe(heightBefore);

  // The line bulges along the edges of the card, but it always passes 12px outside of its corners
  await expect.poll(async () => {
    await center();
    return card.evaluate(el => {
      const canvas = document.getElementById('flow-line-canvas');
      const scale = canvas.width / window.innerWidth;
      const rect = el.getBoundingClientRect();
      const size = Math.round(12 * scale);
      return [rect.left - 12, rect.right + 12].every(cornerX => {
        const x = Math.round(cornerX * scale - size / 2);
        const y = Math.round((rect.bottom + 12) * scale - size / 2);
        const { data } = canvas.getContext('2d').getImageData(x, y, size, size);
        return data.some((value, i) => i % 4 === 3 && value > 0);
      });
    });
  }).toBe(true);
});

test('flow line stays still when not scrolling', async ({ page }) => {
  await page.goto('/blog/en/2017/calculating-eq-c-of-a-multireaction-system/');
  // Wait for initial sketch load and settle
  await page.waitForTimeout(800);
  const topSnap1 = await page.evaluate(() => document.getElementById('flow-line-canvas').toDataURL());
  await page.waitForTimeout(600);
  const topSnap2 = await page.evaluate(() => document.getElementById('flow-line-canvas').toDataURL());
  expect(topSnap2).toBe(topSnap1);

  // Scroll to middle of post, let ease settle, then verify it stops moving
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
  await page.waitForTimeout(1200);
  const midSnap1 = await page.evaluate(() => document.getElementById('flow-line-canvas').toDataURL());
  await page.waitForTimeout(600);
  const midSnap2 = await page.evaluate(() => document.getElementById('flow-line-canvas').toDataURL());
  expect(midSnap2).toBe(midSnap1);
});

test('flow line stays behind header and footer and clear of bottom post navigation', async ({ page }, testInfo) => {
  await page.goto('/blog/en/2017/calculating-eq-c-of-a-multireaction-system/');
  await page.waitForTimeout(600);

  const zIndices = await page.evaluate(() => {
    const z = sel => Number(getComputedStyle(document.querySelector(sel)).zIndex) || 0;
    return {
      canvas: z('#flow-line-canvas'),
      header: z('.site-header'),
      footer: z('.site-footer'),
    };
  });
  expect(zIndices.header).toBeGreaterThan(zIndices.canvas);
  expect(zIndices.footer).toBeGreaterThan(zIndices.canvas);

  const hasInkInRect = async rect => page.evaluate(({ left, top, width, height }) => {
    const canvas = document.getElementById('flow-line-canvas');
    const scale = canvas.width / window.innerWidth;
    const x = Math.max(0, Math.floor(left * scale));
    const y = Math.max(0, Math.floor(top * scale));
    const w = Math.min(canvas.width - x, Math.ceil(width * scale));
    const h = Math.min(canvas.height - y, Math.ceil(height * scale));
    if (w <= 0 || h <= 0) return false;
    const { data } = canvas.getContext('2d').getImageData(x, y, w, h);
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 0) return true;
    }
    return false;
  }, rect);

  // Header area has no line drawn over/through it
  const headerRect = await page.locator('.site-header').boundingBox();
  expect(await hasInkInRect({
    left: 0,
    top: 0,
    width: headerRect.width,
    height: Math.max(1, headerRect.height - 2),
  })).toBe(false);

  // Scroll to bottom of page
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(800);

  // Footer area has no line drawn over it
  const footerRect = await page.locator('.site-footer').boundingBox();
  expect(await hasInkInRect({
    left: 0,
    top: footerRect.y + 2,
    width: footerRect.width,
    height: Math.max(1, footerRect.height - 2),
  })).toBe(false);

  // On desktop, post-navigation cards are not crossed by the line, while the line continues in the right gutter
  if (testInfo.project.name === 'desktop-chrome') {
    const navRect = await page.locator('.post-navigation').boundingBox();
    expect(await hasInkInRect({
      left: navRect.x,
      top: navRect.y,
      width: navRect.width,
      height: navRect.height,
    })).toBe(false);

    const vpWidth = page.viewportSize().width;
    expect(await hasInkInRect({
      left: navRect.x + navRect.width,
      top: navRect.y,
      width: vpWidth - (navRect.x + navRect.width),
      height: footerRect.y - navRect.y,
    })).toBe(true);
  }
});

test('prose tables are styled with cell padding, spacing, and horizontal scroll', async ({ page }) => {
  await page.goto('/blog/en/2026/making-the-normal-mode-analysis-faster/');

  const wrappers = page.locator('.prose .table-wrapper');
  await expect(wrappers).toHaveCount(2);

  const metrics = await wrappers.first().evaluate(wrapper => {
    const table = wrapper.querySelector('table');
    const th = wrapper.querySelector('th');
    const td = wrapper.querySelector('td');
    const ws = getComputedStyle(wrapper);
    const ts = getComputedStyle(table);
    const ths = getComputedStyle(th);
    const tds = getComputedStyle(td);
    return {
      overflowX: ws.overflowX,
      marginBottom: parseFloat(ws.marginBottom),
      borderCollapse: ts.borderCollapse,
      thAlign: ths.textAlign,
      thPaddingLeft: parseFloat(ths.paddingLeft),
      tdPaddingLeft: parseFloat(tds.paddingLeft),
      pageOverflow: document.documentElement.scrollWidth > window.innerWidth,
    };
  });

  expect(metrics.overflowX).toBe('auto');
  expect(metrics.marginBottom).toBeGreaterThan(16);
  expect(metrics.borderCollapse).toBe('collapse');
  expect(metrics.thAlign).toBe('left');
  expect(metrics.thPaddingLeft).toBeGreaterThanOrEqual(10);
  expect(metrics.tdPaddingLeft).toBeGreaterThanOrEqual(10);
  expect(metrics.pageOverflow).toBe(false);
});
