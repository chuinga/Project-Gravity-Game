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

// Records the smallest top value seen, so a short jump is caught even after the rider falls back.
const trackMinTop = (page) =>
  page.evaluate(() => {
    window.__minTop = Infinity;
    const el = document.querySelector('#game-screen img');
    const sample = () => {
      window.__minTop = Math.min(window.__minTop, parseFloat(el.style.top));
      requestAnimationFrame(sample);
    };
    sample();
  });
const minTop = (page) => page.evaluate(() => window.__minTop);
const setScreenAngle = (page, angle) =>
  page.addInitScript((a) => {
    Object.defineProperty(ScreenOrientation.prototype, 'angle', { get: () => a });
  }, angle);
test.describe('touch device', () => {
  const pixel = { ...devices['Pixel 7'] };
  delete pixel.defaultBrowserType;
  test.use(pixel);

  // Emulates iOS: permission API present and answered from the Start tap.
  const stubPermission = (page, result) =>
    page.addInitScript((r) => {
      DeviceOrientationEvent.requestPermission = () => Promise.resolve(r);
    }, result);

  test('jump button shows only while playing, tilt moves', async ({ page }) => {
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
    await expect.poll(() => riderLeft(page)).toBeGreaterThan(start + 20);
    const right = await riderLeft(page);
    for (let i = 0; i < 40; i++) await tilt(page, 80, -30);
    await expect.poll(() => riderLeft(page)).toBeLessThan(right - 20);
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

  test('a real tap on the jump button makes the rider rise', async ({ page, context }) => {
    await stubPermission(page, 'granted');
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await page.locator('#start-button').tap();
    await expect(page.locator('#jump-button')).toBeVisible();
    await trackMinTop(page);
    const before = await riderTop(page);
    // A finger rests on the button for a few frames; Playwright's tap() releases instantly.
    const b = await page.locator('#jump-button').boundingBox();
    const pt = { x: b.x + b.width / 2, y: b.y + b.height / 2, id: 1 };
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] });
    await expect.poll(() => minTop(page)).toBeLessThan(before - 1);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [pt] });
    await expect.poll(() => minTop(page)).toBeLessThan(before - 1);
    await expect(page.locator('#game-screen')).toBeVisible();
    expect(errors).toEqual([]);
  });
  test('multi-touch: jump while an arrow is held', async ({ page, context }) => {
    await stubPermission(page, 'denied');
    await page.goto('/');
    await page.locator('#start-button').tap();
    await expect(page.locator('#right-button')).toBeVisible();
    const center = async (sel) => {
      const b = await page.locator(sel).boundingBox();
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    };
    const arrow = await center('#right-button');
    const jump = await center('#jump-button');
    const cdp = await context.newCDPSession(page);
    const touch = (type, points) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
    await trackMinTop(page);
    const startLeft = await riderLeft(page);
    const before = await riderTop(page);
    const a = { ...arrow, id: 1 };
    const j = { ...jump, id: 2 };
    await touch('touchStart', [a]);
    await touch('touchStart', [a, j]);
    await expect.poll(() => minTop(page)).toBeLessThan(before - 1);
    // Releasing the jump finger must not stop the arrow finger.
    await touch('touchEnd', [j]);
    const mid = await riderLeft(page);
    await expect.poll(() => riderLeft(page)).toBeGreaterThan(Math.max(mid, startLeft) + 10);
    await touch('touchEnd', [a]);
  });
  test.describe('landscape, fixed signs per screen angle', () => {
    // Per the W3C spec: at angle 90 a positive beta means the screen's right side is down.
    for (const [angle, beta, expected] of [
      [90, 30, 'right'],
      [90, -30, 'left'],
      [270, -30, 'right'],
      [270, 30, 'left'],
    ]) {
      test('angle ' + angle + ', beta ' + beta + ' moves ' + expected, async ({ page }) => {
        await setScreenAngle(page, angle);
        await stubPermission(page, 'granted');
        await page.setViewportSize({ width: 844, height: 390 });
        await page.goto('/');
        await page.locator('#start-button').tap();
        await page.waitForTimeout(200);
        if (expected === 'left') {
          // Start away from the left edge: move right first with the opposite sign.
          for (let i = 0; i < 20; i++) await tilt(page, -beta, 5);
          await expect.poll(() => riderLeft(page)).toBeGreaterThan(150);
          for (let i = 0; i < 20; i++) await tilt(page, 0, 5);
        }
        const start = await riderLeft(page);
        for (let i = 0; i < 20; i++) await tilt(page, beta, 5);
        if (expected === 'right') {
          await expect.poll(() => riderLeft(page)).toBeGreaterThan(start + 20);
        } else {
          await expect.poll(() => riderLeft(page)).toBeLessThan(start - 20);
        }
      });
    }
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
    await expect.poll(() => riderLeft(page)).toBeGreaterThan(start + 20);
    await page.keyboard.up('ArrowRight');
    const top = await riderTop(page);
    await page.keyboard.down('ArrowUp');
    await expect.poll(() => riderTop(page)).toBeLessThan(top);
    await page.keyboard.up('ArrowUp');
    await expect(page.locator('#input-message')).toBeHidden();
  });
});
