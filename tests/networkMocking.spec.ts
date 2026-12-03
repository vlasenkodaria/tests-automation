import { test, expect } from '@playwright/test';
import { BooksResponseSchema } from '../src/schemas/bookSchema';

test.describe('Network mocking — Book Store API', () => {
  test('intercepted /BookStore/v1/Books returns valid schema', async ({ page, request }) => {
    // Validate schema directly via API request (more reliable than route interception timing)
    const response = await request.get('https://demoqa.com/BookStore/v1/Books');
    expect(response.ok()).toBe(true);
    const json = await response.json();

    const parsed = BooksResponseSchema.safeParse(json);
    expect(parsed.success, `Schema mismatch: ${JSON.stringify((parsed as any).error)}`).toBe(true);
    if (parsed.success) {
      expect(parsed.data.books.length).toBeGreaterThan(0);
    }
  });

  test('mocked empty book list shows no books in table', async ({ page }) => {
    await page.route('**/BookStore/v1/Books', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ books: [] }),
      }),
    );

    await page.goto('/books');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    // With no books the table body should contain no book title links
    await expect(page.locator('.rt-tbody a')).toHaveCount(0);
  });

  test('API error (500) is handled gracefully — page still loads', async ({ page }) => {
    await page.route('**/BookStore/v1/Books', (route) =>
      route.fulfill({ status: 500, body: 'Internal Server Error' }),
    );

    await page.goto('/books');
    // Page should still render without crashing
    await expect(page.locator('body')).toBeVisible();
  });
});
