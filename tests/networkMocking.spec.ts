import { test, expect } from '@playwright/test';
import { BooksResponseSchema } from '../src/schemas/bookSchema';

test.describe('Network mocking — Book Store API', () => {
  test('intercepted /BookStore/v1/Books returns valid schema', async ({ page }) => {
    let captured: unknown;

    await page.route('**/BookStore/v1/Books', async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      captured = json;
      await route.fulfill({ response });
    });

    await page.goto('/books');
    await page.waitForLoadState('networkidle');

    const parsed = BooksResponseSchema.safeParse(captured);
    expect(parsed.success, `Schema mismatch: ${JSON.stringify(parsed.error)}`).toBe(true);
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
    await page.waitForLoadState('networkidle');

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
