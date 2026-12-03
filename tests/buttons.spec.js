import { test, expect } from '@playwright/test';

test.describe('Buttons page', () => {
  test('no result messages visible on page load', async ({ page }) => {
    await page.goto('/buttons');
    await expect(page.locator('#doubleClickMessage')).toBeHidden();
    await expect(page.locator('#rightClickMessage')).toBeHidden();
    await expect(page.locator('#dynamicClickMessage')).toBeHidden();
  });

  test('double click shows double click message', async ({ page }) => {
    await page.goto('/buttons');
    await page.dblclick('#doubleClickBtn');
    await expect(page.locator('#doubleClickMessage')).toHaveText('You have done a double click');
  });

  test('single click on double-click button does not trigger message', async ({ page }) => {
    await page.goto('/buttons');
    await page.click('#doubleClickBtn');
    await expect(page.locator('#doubleClickMessage')).toBeHidden();
  });

  test('right click shows right click message', async ({ page }) => {
    await page.goto('/buttons');
    await page.click('#rightClickBtn', { button: 'right' });
    await expect(page.locator('#rightClickMessage')).toHaveText('You have done a right click');
  });

  test('left click on right-click button does not trigger message', async ({ page }) => {
    await page.goto('/buttons');
    await page.click('#rightClickBtn');
    await expect(page.locator('#rightClickMessage')).toBeHidden();
  });

  test('dynamic click button shows click message', async ({ page }) => {
    await page.goto('/buttons');
    await page.getByRole('button', { name: 'Click Me', exact: true }).click();
    await expect(page.locator('#dynamicClickMessage')).toHaveText('You have done a dynamic click');
  });

  test('each button message is independent', async ({ page }) => {
    await page.goto('/buttons');
    await page.dblclick('#doubleClickBtn');
    await expect(page.locator('#rightClickMessage')).toBeHidden();
    await expect(page.locator('#dynamicClickMessage')).toBeHidden();
  });
});
