import { test, expect } from '@playwright/test';

test.describe('Modal Dialogs page', () => {
  // — Small modal —

  test('small modal opens with correct title', async ({ page }) => {
    await page.goto('/modal-dialogs');
    await page.click('#showSmallModal');
    await expect(page.locator('.modal-content')).toBeVisible();
    await expect(page.locator('#example-modal-sizes-title-sm')).toHaveText('Small Modal');
  });

  test('small modal closes via Close button', async ({ page }) => {
    await page.goto('/modal-dialogs');
    await page.click('#showSmallModal');
    await expect(page.locator('.modal-content')).toBeVisible();
    await page.click('#closeSmallModal');
    await expect(page.locator('.modal-content')).toBeHidden();
  });

  test('small modal closes via Escape key', async ({ page }) => {
    await page.goto('/modal-dialogs');
    await page.click('#showSmallModal');
    await expect(page.locator('.modal-content')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.modal-content')).toBeHidden();
  });

  test('small modal body contains expected text', async ({ page }) => {
    await page.goto('/modal-dialogs');
    await page.click('#showSmallModal');
    await expect(page.locator('.modal-body')).toContainText('small modal');
  });

  // — Large modal —

  test('large modal opens with correct title', async ({ page }) => {
    await page.goto('/modal-dialogs');
    await page.click('#showLargeModal');
    await expect(page.locator('.modal-content')).toBeVisible();
    await expect(page.locator('#example-modal-sizes-title-lg')).toHaveText('Large Modal');
  });

  test('large modal closes via Close button', async ({ page }) => {
    await page.goto('/modal-dialogs');
    await page.click('#showLargeModal');
    await page.click('#closeLargeModal');
    await expect(page.locator('.modal-content')).toBeHidden();
  });

  test('large modal body has content', async ({ page }) => {
    await page.goto('/modal-dialogs');
    await page.click('#showLargeModal');
    const bodyText = await page.locator('.modal-body').innerText();
    expect(bodyText.length).toBeGreaterThan(10);
  });

  // — Guard —

  test('no modal is visible on page load', async ({ page }) => {
    await page.goto('/modal-dialogs');
    await expect(page.locator('.modal-content')).toBeHidden();
  });
});
