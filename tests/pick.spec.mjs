import { test, expect } from '@playwright/test';

// The Seattle letter page lets a reader check addresses and open one email to all of them.
test('checked addresses on the Seattle letter page open one email to all of them', async ({ page }) => {
  await page.goto('/receipts/sources/2026-12-30-seattle-civil-rights.html');
  const pick = page.locator('#pick');
  await pick.locator('summary').click();
  const boxes = pick.locator('#pick-list input[type=checkbox]');
  expect(await boxes.count()).toBeGreaterThan(900);
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await expect(pick.locator('#pick-count')).toHaveText('2 checked.');
  const a = await boxes.nth(0).inputValue(), b = await boxes.nth(1).inputValue();
  await expect(pick.locator('.pickgo')).toHaveAttribute('href', `mailto:${a},${b}`);
  await pick.locator('#pick-find').fill('kingcounty.gov');
  const shown = await pick.locator('#pick-list li:not([hidden])').count();
  expect(shown).toBeGreaterThan(1);
  await pick.locator('#pick-all').click();
  await expect(pick.locator('#pick-count')).toHaveText(`${shown + 2} checked.`);
  await pick.locator('#pick-none').click();
  await expect(pick.locator('#pick-count')).toHaveText('None checked.');
});
