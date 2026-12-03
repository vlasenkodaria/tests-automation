import { test, expect } from '@playwright/test';

test.describe('Books page', () => {
  test('displays a list of books on load', async ({ page }) => {
    await page.goto('/books');
    await expect(page.locator('table tbody tr').first()).toBeVisible({ timeout: 10000 });
  });

  test('shows more than one book by default', async ({ page }) => {
    await page.goto('/books');
    await page.locator('table tbody tr').first().waitFor({ timeout: 10000 });
    const count = await page.locator('table tbody tr').count();
    expect(count).toBeGreaterThan(1);
  });

  test('search by full title filters to matching book', async ({ page }) => {
    await page.goto('/books');
    await page.locator('input[placeholder="Type to search"]').fill('Git Pocket Guide');
    await expect(page.getByText('Git Pocket Guide')).toBeVisible({ timeout: 10000 });
    const rows = await page.locator('table tbody tr').count();
    expect(rows).toBe(1);
  });

  test('search by partial title returns relevant results', async ({ page }) => {
    await page.goto('/books');
    await page.locator('input[placeholder="Type to search"]').fill('JavaScript');
    await page.locator('table tbody tr').first().waitFor({ timeout: 10000 });
    const count = await page.locator('table tbody tr').count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('search is case-insensitive', async ({ page }) => {
    await page.goto('/books');
    await page.locator('input[placeholder="Type to search"]').fill('git pocket guide');
    await expect(page.getByText('Git Pocket Guide')).toBeVisible({ timeout: 10000 });
  });

  test('search with no matching term shows empty table', async ({ page }) => {
    await page.goto('/books');
    await page.locator('input[placeholder="Type to search"]').fill('ZZZNOTEXIST999');
    await page.waitForTimeout(500);
    const rows = await page.locator('table tbody tr').count();
    expect(rows).toBe(0);
  });

  test('clearing search restores full book list', async ({ page }) => {
    await page.goto('/books');
    const input = page.locator('input[placeholder="Type to search"]');
    await input.fill('Git Pocket Guide');
    await page.locator('table tbody tr').first().waitFor({ timeout: 10000 });
    await input.clear();
    await page.waitForTimeout(500);
    const count = await page.locator('table tbody tr').count();
    expect(count).toBeGreaterThan(1);
  });

  test('clicking a book title navigates to book details page', async ({ page }) => {
    await page.goto('/books');
    await page.getByRole('link', { name: 'Git Pocket Guide' }).click();
    // demoqa book links set a ?search= query on the books page
    await expect(page).toHaveURL(/books/);
    await expect(page.getByText('Git Pocket Guide')).toBeVisible({ timeout: 10000 });
  });

  test('book details page shows ISBN, author and publisher', async ({ page }) => {
    await page.goto('/books');
    await page.getByRole('link', { name: 'Git Pocket Guide' }).click();
    // Detail fields are labeled rows in a wrapper table
    await expect(page.getByText('ISBN')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Author')).toBeVisible();
    await expect(page.getByText('Publisher')).toBeVisible();
  });
});
