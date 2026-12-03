import { test, expect } from '@playwright/test';

test.describe('Broken Links - Images page', () => {
  test('valid image is displayed (non-zero natural dimensions)', async ({ page }) => {
    await page.goto('/broken');
    await page.evaluate(() =>
      Promise.all(Array.from(document.images).map(img =>
        img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; })
      ))
    );
    // The valid image (assets CDN) loads with naturalWidth > 0
    const isLoaded = await page.evaluate(() => {
      const img = Array.from(document.images).find(i => i.src.includes('Toolsqa-DZdwt2ul'));
      return img ? img.complete && img.naturalWidth > 0 : false;
    });
    expect(isLoaded).toBe(true);
  });

  test('broken image is not displayed (zero natural dimensions)', async ({ page }) => {
    await page.goto('/broken');
    await page.evaluate(() =>
      Promise.all(Array.from(document.images).map(img =>
        img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; })
      ))
    );
    // The broken image (images/Toolsqa.jpg) fails to render — naturalWidth === 0
    const isBroken = await page.evaluate(() => {
      const img = Array.from(document.images).find(i => i.src.includes('images/Toolsqa.jpg'));
      return img ? img.complete && img.naturalWidth === 0 : false;
    });
    expect(isBroken).toBe(true);
  });

  test('valid link returns 200', async ({ page, request }) => {
    await page.goto('/broken');
    const response = await request.get('https://demoqa.com/');
    expect(response.status()).toBe(200);
  });

  test('broken link returns 500', async ({ page, request }) => {
    await page.goto('/broken');
    const response = await request.get('http://the-internet.herokuapp.com/status_codes/500');
    expect(response.status()).toBe(500);
  });
});
