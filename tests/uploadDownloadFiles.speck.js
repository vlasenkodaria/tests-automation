import { test, expect } from '@playwright/test';

test.describe('Upload and Download page', () => {
  // — Upload —

  test('upload a text file shows filename in upload path', async ({ page }) => {
    await page.goto('/upload-download');
    await page.setInputFiles('#uploadFile', {
      name: 'test-upload.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('hello world'),
    });
    await expect(page.locator('#uploadedFilePath')).toContainText('test-upload.txt');
  });

  test('upload a PNG file shows filename in upload path', async ({ page }) => {
    await page.goto('/upload-download');
    // Minimal 1×1 transparent PNG bytes
    const pngBytes = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c6260000000020001e221bc330000000049454e44ae426082',
      'hex'
    );
    await page.setInputFiles('#uploadFile', {
      name: 'sample.png',
      mimeType: 'image/png',
      buffer: pngBytes,
    });
    await expect(page.locator('#uploadedFilePath')).toContainText('sample.png');
  });

  test('upload path is not shown before choosing a file', async ({ page }) => {
    await page.goto('/upload-download');
    await expect(page.locator('#uploadedFilePath')).toBeEmpty();
  });

  // — Download —

  test('download button triggers a file download', async ({ page }) => {
    await page.goto('/upload-download');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('#downloadButton'),
    ]);
    expect(download.suggestedFilename()).toBeTruthy();
  });

  test('downloaded file has expected filename', async ({ page }) => {
    await page.goto('/upload-download');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('#downloadButton'),
    ]);
    expect(download.suggestedFilename()).toBe('sampleFile.jpeg');
  });
});
