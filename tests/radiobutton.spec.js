import { test, expect } from '@playwright/test';

test.describe('Radio Button page', () => {
  test('selecting Yes shows "Yes" in success text', async ({ page }) => {
    await page.goto('/radio-button');
    await page.locator('label[for="yesRadio"]').click();
    await expect(page.locator('.text-success')).toHaveText('Yes');
  });

  test('selecting Impressive shows "Impressive" in success text', async ({ page }) => {
    await page.goto('/radio-button');
    await page.locator('label[for="impressiveRadio"]').click();
    await expect(page.locator('.text-success')).toHaveText('Impressive');
  });

  test('"No" radio button is disabled', async ({ page }) => {
    await page.goto('/radio-button');
    await expect(page.locator('#noRadio')).toBeDisabled();
  });

  test('selection result is not shown before clicking any radio', async ({ page }) => {
    await page.goto('/radio-button');
    await expect(page.locator('.text-success')).toBeHidden();
  });

  test('switching from Yes to Impressive updates the result', async ({ page }) => {
    await page.goto('/radio-button');
    await page.locator('label[for="yesRadio"]').click();
    await expect(page.locator('.text-success')).toHaveText('Yes');
    await page.locator('label[for="impressiveRadio"]').click();
    await expect(page.locator('.text-success')).toHaveText('Impressive');
  });

  test('only one radio can be selected at a time', async ({ page }) => {
    await page.goto('/radio-button');
    await page.locator('label[for="yesRadio"]').click();
    await page.locator('label[for="impressiveRadio"]').click();
    await expect(page.locator('#yesRadio')).not.toBeChecked();
    await expect(page.locator('#impressiveRadio')).toBeChecked();
  });
});
