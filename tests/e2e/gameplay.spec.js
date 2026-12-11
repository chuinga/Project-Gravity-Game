import { test, expect, devices } from '@playwright/test';

// The page clock is faked so game time only moves when the test says so: a whole game
// (which takes about half a minute of play) runs in a moment and every step is deterministic.
const STEP = 1000 / 60;

async function open(page, { errors = [] } = {}) {
  await page.addInitScript(() => {
    window.__unhandled = [];
    window.addEventListener('unhandledrejection', (e) => window.__unhandled.push(String(e.reason)));
  });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.install({ time: 0 });
  await page.goto('/');
  await page.clock.pauseAt(60_000); // from here on time moves only with runFor()
  return errors;
}

const num = (page, selector, prop) =>
  page.evaluate(([s, p]) => parseFloat(document.querySelector(s).style[p]), [selector, prop]);
const riderLeft = (page) => num(page, '#game-screen img', 'left');
const riderTop = (page) => num(page, '#game-screen img', 'top');
const unhandled = (page) => page.evaluate(() => window.__unhandled);

async function playUntilGameOver(page) {
  for (let i = 0; i < 20; i++) {
    await page.clock.runFor(10_000); // an idle rider is hit by every obstacle
    if (await page.locator('#game-end').isVisible()) return;
  }
  throw new Error('game did not end');
}

test.describe('desktop gameplay', () => {
  test('restart resets the game without reloading the page', async ({ page }) => {
    const errors = await open(page);
    await page.evaluate(() => (window.__marker = 1));
    await page.locator('#start-button').click();
    await playUntilGameOver(page);
    await expect(page.locator('#outcome')).toHaveText('Lose!');
    await page.locator('#restart-button').click();
    expect(await page.evaluate(() => window.__marker)).toBe(1); // no reload
    await expect(page.locator('#game-intro')).toBeVisible();
    await expect(page.locator('#game-end')).toBeHidden();
    await expect(page.locator('#lives')).toHaveText('3');
    await expect(page.locator('#score')).toHaveText('0');
    // nothing is left on the stage from the previous game
    await expect(page.locator('#game-screen img')).toHaveCount(0);
    await page.locator('#start-button').click();
    await expect(page.locator('#game-screen')).toBeVisible();
    await expect(page.locator('#game-screen img')).toHaveCount(1);
    await page.clock.runFor(STEP * 2);
    expect(await riderLeft(page)).toBe(30);
    expect(await riderTop(page)).toBe(700);
    await expect(page.locator('#lives')).toHaveText('3');
    expect(errors).toEqual([]);
    expect(await unhandled(page)).toEqual([]);
  });

  test('game over then restart works repeatedly without errors', async ({ page }) => {
    const errors = await open(page);
    for (let round = 0; round < 3; round++) {
      await page.locator('#start-button').click();
      await expect(page.locator('#game-screen img')).toHaveCount(1);
      await playUntilGameOver(page);
      await page.locator('#restart-button').click();
      await expect(page.locator('#game-intro')).toBeVisible();
    }
    expect(errors).toEqual([]);
    expect(await unhandled(page)).toEqual([]);
  });

  test('keyboard movement and jump keep the original feel', async ({ page }) => {
    await open(page);
    await page.locator('#start-button').click();
    await page.clock.runFor(STEP * 3);
    const start = await riderLeft(page);
    await page.keyboard.down('ArrowRight');
    await page.clock.runFor(500); // 30 steps at 6 px = 180 px
    await page.keyboard.up('ArrowRight');
    const moved = (await riderLeft(page)) - start;
    expect(moved).toBeGreaterThanOrEqual(174);
    expect(moved).toBeLessThanOrEqual(186);
    await page.keyboard.down('ArrowUp');
    await page.clock.runFor(200);
    expect(await riderTop(page)).toBeLessThan(700);
    await page.keyboard.up('ArrowUp');
    await page.clock.runFor(1500);
    expect(await riderTop(page)).toBe(700);
    // a second jump works after landing
    await page.keyboard.down('ArrowUp');
    await page.clock.runFor(100);
    expect(await riderTop(page)).toBeLessThan(700);
  });

  test('jump after a restart works (no stale jump state)', async ({ page }) => {
    await open(page);
    await page.locator('#start-button').click();
    await page.keyboard.down('ArrowUp'); // held while the game ends
    await playUntilGameOver(page);
    await page.locator('#restart-button').click();
    await page.keyboard.up('ArrowUp');
    await page.locator('#start-button').click();
    await page.keyboard.down('ArrowUp');
    await page.clock.runFor(200);
    expect(await riderTop(page)).toBeLessThan(700);
  });

  test('blocked autoplay raises no unhandled rejection', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = () =>
        Promise.reject(new DOMException('blocked', 'NotAllowedError'));
    });
    const errors = await open(page);
    await page.locator('#start-button').click();
    await playUntilGameOver(page);
    expect(errors).toEqual([]);
    expect(await unhandled(page)).toEqual([]);
  });

  test('missing audio files raise no unhandled rejection', async ({ page }) => {
    await page.route('**/assets/audio/*', (route) => route.fulfill({ status: 404, body: '' }));
    const errors = await open(page);
    await page.locator('#start-button').click();
    await playUntilGameOver(page);
    expect(errors).toEqual([]);
    expect(await unhandled(page)).toEqual([]);
  });
});

test.describe('touch gameplay', () => {
  const pixel = { ...devices['Pixel 7'] };
  delete pixel.defaultBrowserType;
  test.use(pixel);

  test('jump button and arrows still work after a restart', async ({ page }) => {
    await page.addInitScript(() => {
      DeviceOrientationEvent.requestPermission = () => Promise.resolve('denied');
    });
    const errors = await open(page);
    await page.locator('#start-button').tap();
    await playUntilGameOver(page);
    await page.locator('#restart-button').tap();
    await expect(page.locator('#game-intro')).toBeVisible();
    await page.locator('#start-button').tap();
    await expect(page.locator('#jump-button')).toBeVisible();
    await expect(page.locator('#right-button')).toBeVisible();
    await page.clock.runFor(STEP * 3);
    const start = await riderLeft(page);
    await page.locator('#right-button').dispatchEvent('pointerdown', { pointerId: 3 });
    await page.clock.runFor(300);
    await page.locator('#right-button').dispatchEvent('pointerup', { pointerId: 3 });
    expect(await riderLeft(page)).toBeGreaterThan(start + 80);
    await page.locator('#jump-button').dispatchEvent('pointerdown', { pointerId: 4 });
    await page.clock.runFor(150);
    expect(await riderTop(page)).toBeLessThan(700);
    await page.locator('#jump-button').dispatchEvent('pointerup', { pointerId: 4 });
    expect(errors).toEqual([]);
  });
});
