import { test, expect } from '@playwright/test';

test('loads, starts the game and raises no page errors', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/');
  await expect(page.locator('#start-button')).toBeVisible();

  await page.locator('#start-button').click();
  await expect(page.locator('#game-screen')).toBeVisible();
  await expect(page.locator('#game-intro')).toBeHidden();

  // Let the game loop run for a few frames and exercise the controls.
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(500);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(500);

  await expect(page.locator('#lives')).toHaveText('3');
  expect(pageErrors).toEqual([]);
});
