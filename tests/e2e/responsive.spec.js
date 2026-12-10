import { test, expect } from '@playwright/test';

const viewports = [
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844 },
  { name: '844x390', width: 844, height: 390 },
];

const noHorizontalScroll = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

for (const vp of viewports) {
  test(`fits the screen at ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    // Intro screen: start button inside the viewport, no horizontal scroll.
    const startBox = await page.locator('#start-button').boundingBox();
    expect(startBox.x).toBeGreaterThanOrEqual(0);
    expect(startBox.x + startBox.width).toBeLessThanOrEqual(vp.width);
    expect(startBox.y + startBox.height).toBeLessThanOrEqual(vp.height);
    expect(await noHorizontalScroll(page)).toBe(true);
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight),
    ).toBe(true);
    await page.screenshot({ path: `.agents/tasks/screenshots/intro-${vp.name}.png` });

    // Game screen: whole stage inside the viewport.
    await page.locator('#start-button').click();
    await expect(page.locator('#game-screen')).toBeVisible();
    await page.waitForTimeout(300);
    const box = await page.locator('#game-screen').boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(-0.5);
    expect(box.y).toBeGreaterThanOrEqual(-0.5);
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 0.5);
    expect(box.y + box.height).toBeLessThanOrEqual(vp.height + 0.5);
    expect(await noHorizontalScroll(page)).toBe(true);
    await page.screenshot({ path: `.agents/tasks/screenshots/game-${vp.name}.png` });

    expect(pageErrors).toEqual([]);
  });
}
