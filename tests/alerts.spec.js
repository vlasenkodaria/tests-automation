import { test, expect } from '@playwright/test';

test.describe('Alerts page', () => {
  test('simple alert fires immediately with correct message', async ({ page }) => {
    await page.goto('/alerts');
    page.once('dialog', async dialog => {
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toBe('You clicked a button');
      await dialog.accept();
    });
    await page.click('#alertButton');
  });

  test('timed alert appears after delay with correct message', async ({ page }) => {
    await page.goto('/alerts');
    page.once('dialog', async dialog => {
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toBe('This alert appeared after 5 seconds');
      await dialog.accept();
    });
    await page.click('#timerAlertButton');
    await page.waitForTimeout(7000);
  });

  test('confirm alert — accept shows Ok result', async ({ page }) => {
    await page.goto('/alerts');
    page.once('dialog', async dialog => {
      expect(dialog.type()).toBe('confirm');
      expect(dialog.message()).toBe('Do you confirm action?');
      await dialog.accept();
    });
    await page.click('#confirmButton');
    await expect(page.locator('#confirmResult')).toHaveText('You selected Ok');
  });

  test('confirm alert — dismiss shows Cancel result', async ({ page }) => {
    await page.goto('/alerts');
    page.once('dialog', async dialog => {
      expect(dialog.type()).toBe('confirm');
      await dialog.dismiss();
    });
    await page.click('#confirmButton');
    await expect(page.locator('#confirmResult')).toHaveText('You selected Cancel');
  });

  test('prompt alert — accept with text shows entered value', async ({ page }) => {
    await page.goto('/alerts');
    page.once('dialog', async dialog => {
      expect(dialog.type()).toBe('prompt');
      expect(dialog.message()).toBe('Please enter your name');
      await dialog.accept('Daria');
    });
    await page.click('#promtButton');
    await expect(page.locator('#promptResult')).toHaveText('You entered Daria');
  });

  test('prompt alert — dismiss does not update result element', async ({ page }) => {
    await page.goto('/alerts');
    page.once('dialog', async dialog => {
      await dialog.dismiss();
    });
    await page.click('#promtButton');
    // demoqa only sets #promptResult when person != null && person != ""
    // dismissing returns null → element is never added to DOM
    await expect(page.locator('#promptResult')).toHaveCount(0);
  });

  test('prompt alert — accept with empty string does not update result element', async ({ page }) => {
    await page.goto('/alerts');
    page.once('dialog', async dialog => {
      await dialog.accept('');
    });
    await page.click('#promtButton');
    // empty string is treated same as null → result element not shown
    await expect(page.locator('#promptResult')).toHaveCount(0);
  });

  test('confirm result area is not in DOM before any interaction', async ({ page }) => {
    await page.goto('/alerts');
    // #confirmResult only appears after clicking the confirm button
    await expect(page.locator('#confirmResult')).toHaveCount(0);
  });
});
