import { test, expect, devices } from '@playwright/test';

const tilt = (page, beta, gamma) =>
  page.evaluate(
    ({ beta, gamma }) =>
      window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { beta, gamma })),
    { beta, gamma },
  );
const riderLeft = (page) =>
  page.evaluate(() => parseFloat(document.querySelector('#game-screen img').style.left));
const riderTop = (page) =>
  page.evaluate(() => parseFloat(document.querySelector('#game-screen img').style.top));

test.describe('touch device', () => {
  const pixel = { ...devices['Pixel 7'] };
  delete pixel.defaultBrowserType;
  test.use(pixel);

  // Emulates iOS: permission API present and answered from the Start tap.
  const stubPermission = (page, result) =>
    page.addInitScript((r) => {
      DeviceOrientationEvent.requestPermission = () => Promise.resolve(r);
    }, result);

  test('jump button shows only while playing, tap jumps, tilt moves', async ({ page }) => {
    await stubPermission(page, 'granted');
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await expect(page.locator('#jump-button')).toBeHidden();
    await expect(page.locator('.instructions-touch').first()).toBeVisible();
    await expect(page.locator('.instructions-keys').first()).toBeHidden();
    await page.locator('#start-button').tap();
    await expect(page.locator('#jump-button')).toBeVisible();
    const box = await page.locator('#jump-button').boundingBox();
    const vp = page.viewportSize();
    expect(box.width).toBeGreaterThanOrEqual(48);
    expect(box.x + box.width).toBeGreaterThan(vp.width - 40);
    expect(box.y + box.height).toBeGreaterThan(vp.height - 40);

    await page.waitForTimeout(200);
    const start = await riderLeft(page);
    for (let i = 0; i < 15; i++) await tilt(page, 80, 30);
    await page.waitForTimeout(500);
    const right = await riderLeft(page);
    expect(right).toBeGreaterThan(start + 20);
    for (let i = 0; i < 40; i++) await tilt(page, 80, -30);
    await page.waitForTimeout(500);
    expect(await riderLeft(page)).toBeLessThan(right - 20);
    for (let i = 0; i < 40; i++) await tilt(page, 80, 0);
    await page.waitForTimeout(100);
    const a = await riderLeft(page);
    await page.waitForTimeout(200);
    expect(await riderLeft(page)).toBe(a);

    // Tap the jump button (real touch tap): the rider rises.
    const topBefore = await riderTop(page);
    await page.locator('#jump-button').dispatchEvent('pointerdown', { pointerId: 7 });
    await page.waitForTimeout(150);
    expect(await riderTop(page)).toBeLessThan(topBefore);
    await page.locator('#jump-button').dispatchEvent('pointerup', { pointerId: 7 });
    expect(errors).toEqual([]);
  });

  test('a real tap on the jump button does not throw and keeps playing', async ({ page }) => {
    await stubPermission(page, 'granted');
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await page.locator('#start-button').tap();
    await page.locator('#jump-button').tap();
    await expect(page.locator('#game-screen')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('landscape uses beta', async ({ page }) => {
    await stubPermission(page, 'granted');
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto('/');
    await page.locator('#start-button').tap();
    await page.waitForTimeout(200);
    const start = await riderLeft(page);
    // Playwright reports the landscape angle for a wider-than-tall viewport.
    const angle = await page.evaluate(() => screen.orientation.angle);
    for (let i = 0; i < 15; i++) await tilt(page, angle === 270 ? -30 : 30, 5);
    await page.waitForTimeout(500);
    expect(await riderLeft(page)).toBeGreaterThan(start + 20);
  });

  test('on-screen arrows and a message appear when permission is denied', async ({ page }) => {
    await stubPermission(page, 'denied');
    await page.goto('/');
    await page.locator('#start-button').tap();
    await expect(page.locator('#input-message')).toContainText('denied');
    await expect(page.locator('#left-button')).toBeVisible();
    await expect(page.locator('#jump-button')).toBeVisible();
  });

  test('on-screen arrows appear when no sensor events arrive', async ({ page }) => {
    await stubPermission(page, 'granted');
    await page.goto('/');
    await page.locator('#start-button').tap();
    await expect(page.locator('#input-message')).toBeVisible({ timeout: 4000 });
    await expect(page.locator('#left-button')).toBeVisible();
  });
});

test.describe('desktop', () => {
  test('no touch UI, keyboard still moves and jumps', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#jump-button')).toBeHidden();
    await page.locator('#start-button').click();
    await expect(page.locator('#jump-button')).toBeHidden();
    await expect(page.locator('.instructions-touch').first()).toBeHidden();
    await page.waitForTimeout(200);
    const start = await riderLeft(page);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(400);
    await page.keyboard.up('ArrowRight');
    expect(await riderLeft(page)).toBeGreaterThan(start + 20);
    const top = await riderTop(page);
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(150);
    expect(await riderTop(page)).toBeLessThan(top);
    await page.keyboard.up('ArrowUp');
    await expect(page.locator('#input-message')).toBeHidden();
  });
});
