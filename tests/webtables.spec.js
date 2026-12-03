import { test, expect } from '@playwright/test';

test.describe('Web Tables page', () => {
  // — Positive: add —

  test('add a new record and verify it appears in the table', async ({ page }) => {
    await page.goto('/webtables');
    await page.click('#addNewRecordButton');
    await page.fill('#firstName', 'John');
    await page.fill('#lastName', 'Doe');
    await page.fill('#userEmail', 'john.doe@example.com');
    await page.fill('#age', '30');
    await page.fill('#salary', '5000');
    await page.fill('#department', 'QA');
    await page.click('#submit');
    await expect(page.getByText('john.doe@example.com')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('body')).toContainText('John');
    await expect(page.locator('body')).toContainText('Doe');
    await expect(page.locator('body')).toContainText('QA');
  });

  // — Negative: add with missing required fields —

  test('submitting add form without required fields shows validation', async ({ page }) => {
    await page.goto('/webtables');
    await page.click('#addNewRecordButton');
    await page.click('#submit');
    // Required HTML5 fields prevent submit; modal stays open
    await expect(page.locator('.modal-content')).toBeVisible();
    await expect(page.locator('#firstName:invalid')).toBeAttached();
  });

  test('submitting add form with invalid email format shows validation', async ({ page }) => {
    await page.goto('/webtables');
    await page.click('#addNewRecordButton');
    await page.fill('#firstName', 'John');
    await page.fill('#lastName', 'Doe');
    await page.fill('#userEmail', 'not-an-email');
    await page.fill('#age', '30');
    await page.fill('#salary', '5000');
    await page.fill('#department', 'QA');
    await page.click('#submit');
    // Invalid email: modal stays open
    await expect(page.locator('.modal-content')).toBeVisible();
  });

  // — Search —

  test('search by first name filters results', async ({ page }) => {
    await page.goto('/webtables');
    await page.fill('#searchBox', 'Cierra');
    await expect(page.getByRole('cell', { name: 'Cierra', exact: true })).toBeVisible({ timeout: 10000 });
  });

  test('search by department filters results', async ({ page }) => {
    await page.goto('/webtables');
    await page.fill('#searchBox', 'Insurance');
    await expect(page.getByRole('cell', { name: 'Insurance', exact: true })).toBeVisible({ timeout: 10000 });
    // Other departments should not appear
    await expect(page.getByRole('cell', { name: 'Compliance', exact: true })).toBeHidden();
  });

  test('search with no matching term hides all known records', async ({ page }) => {
    await page.goto('/webtables');
    await page.fill('#searchBox', 'ZZZNOTEXIST999');
    await page.waitForTimeout(500);
    await expect(page.getByRole('cell', { name: 'Cierra', exact: true })).toBeHidden();
  });

  test('clearing search restores known records', async ({ page }) => {
    await page.goto('/webtables');
    await page.fill('#searchBox', 'Cierra');
    await expect(page.getByRole('cell', { name: 'Cierra', exact: true })).toBeVisible({ timeout: 5000 });
    await page.locator('#searchBox').clear();
    await page.waitForTimeout(300);
    // Other records reappear
    await expect(page.getByRole('cell', { name: 'Alden', exact: true })).toBeVisible({ timeout: 5000 });
  });

  // — Edit —

  test('edit a record and verify updated value', async ({ page }) => {
    await page.goto('/webtables');
    await page.locator('span[title="Edit"]').first().click();
    await page.locator('#salary').clear();
    await page.fill('#salary', '99999');
    await page.click('#submit');
    await expect(page.getByText('99999')).toBeVisible({ timeout: 10000 });
  });

  // — Delete —

  test('delete first record removes Cierra from the table', async ({ page }) => {
    await page.goto('/webtables');
    // Cierra is in row 1 — delete her and verify she is gone
    await expect(page.getByRole('cell', { name: 'Cierra', exact: true })).toBeVisible({ timeout: 5000 });
    await page.locator('span[title="Delete"]').first().click();
    await page.waitForTimeout(300);
    await expect(page.getByRole('cell', { name: 'Cierra', exact: true })).toBeHidden();
  });
});
