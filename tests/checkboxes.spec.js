import { test, expect } from '@playwright/test';

test.describe('Checkbox tree', () => {
  test('checking Home selects all children and shows result', async ({ page }) => {
    await page.goto('/checkbox');
    await page.getByRole('checkbox', { name: 'Select Home' }).click();
    await expect(page.locator('#result')).toContainText('home');
    await expect(page.locator('#result')).toContainText('desktop');
    await expect(page.locator('#result')).toContainText('documents');
  });

  test('unchecking Home removes result from page', async ({ page }) => {
    await page.goto('/checkbox');
    await page.getByRole('checkbox', { name: 'Select Home' }).click(); // check
    await expect(page.locator('#result')).toContainText('home');
    await page.getByRole('checkbox', { name: 'Select Home' }).click(); // uncheck
    // demoqa removes #result from DOM entirely when nothing is selected
    await expect(page.locator('#result')).toHaveCount(0, { timeout: 10000 });
  });

  test('result element is not in DOM before any selection', async ({ page }) => {
    await page.goto('/checkbox');
    // demoqa only adds #result to DOM after a checkbox is selected
    await expect(page.locator('#result')).toHaveCount(0);
  });

  test('checking Home then checking again (toggle) removes result', async ({ page }) => {
    await page.goto('/checkbox');
    await page.getByRole('checkbox', { name: 'Select Home' }).click();
    await expect(page.locator('#result')).toContainText('home');
    // Second click unchecks — result disappears
    await page.getByRole('checkbox', { name: 'Select Home' }).click();
    await expect(page.locator('#result')).toHaveCount(0, { timeout: 10000 });
  });

  test('result lists multiple child nodes when Home is checked', async ({ page }) => {
    await page.goto('/checkbox');
    await page.getByRole('checkbox', { name: 'Select Home' }).click();
    const resultText = await page.locator('#result').innerText();
    // All top-level children should appear in result
    expect(resultText).toContain('desktop');
    expect(resultText).toContain('documents');
    expect(resultText).toContain('downloads');
  });
});
