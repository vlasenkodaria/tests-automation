import { test, expect } from '@playwright/test';

test.describe('Nested Frames page', () => {
  test('should get text from parent and child frames', async ({ page }) => {
    await page.goto('/nestedframes');

    // Wait for the outer iframe to be present in the DOM
    await page.waitForSelector('iframe');

    // Use frameLocator to access content inside the iframes
    const parentFrameLocator = page.frameLocator('iframe').first();
    const parentText = await parentFrameLocator.locator('body').innerText();
    expect(parentText).toContain('Parent frame');

    const childText = await parentFrameLocator.frameLocator('iframe').locator('body').innerText();
    expect(childText).toContain('Child Iframe');
  });
});
