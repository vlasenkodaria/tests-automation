import { test, expect } from '@playwright/test';

test.describe('Text Box form', () => {
  // — Positive —

  test('submit with all fields shows output', async ({ page }) => {
    await page.goto('/text-box');
    await page.fill('#userName', 'Automation Test');
    await page.fill('#userEmail', 'test@test.com');
    await page.fill('#currentAddress', 'Frankfurt, Germany');
    await page.fill('#permanentAddress', 'Berlin, Germany');
    await page.click('#submit');
    await expect(page.locator('#output')).toBeVisible();
    await expect(page.locator('#name')).toContainText('Automation Test');
    await expect(page.locator('#email')).toContainText('test@test.com');
    // Both the textarea and the output <p> share the id; scope to #output to avoid strict mode
    await expect(page.locator('#output').locator('#currentAddress')).toContainText('Frankfurt, Germany');
    await expect(page.locator('#output').locator('#permanentAddress')).toContainText('Berlin, Germany');
  });

  test('output displays correct full name from input', async ({ page }) => {
    await page.goto('/text-box');
    await page.fill('#userName', 'Jane Smith');
    await page.fill('#userEmail', 'jane@example.com');
    await page.click('#submit');
    await expect(page.locator('#name')).toContainText('Jane Smith');
  });

  test('special characters in name are reflected in output', async ({ page }) => {
    await page.goto('/text-box');
    await page.fill('#userName', "O'Brien-Müller");
    await page.fill('#userEmail', 'test@test.com');
    await page.click('#submit');
    await expect(page.locator('#name')).toContainText("O'Brien-Müller");
  });

  // — Negative —

  test('invalid email format suppresses output', async ({ page }) => {
    await page.goto('/text-box');
    await page.fill('#userName', 'Test User');
    await page.fill('#userEmail', 'not-an-email');
    await page.click('#submit');
    // demoqa validates email: invalid format → #output stays hidden
    await expect(page.locator('#output')).toBeHidden();
  });

  test('output is not visible before submit', async ({ page }) => {
    await page.goto('/text-box');
    await expect(page.locator('#output')).toBeHidden();
  });

  test('submitting only name without email shows name in output', async ({ page }) => {
    await page.goto('/text-box');
    await page.fill('#userName', 'Solo Name');
    await page.click('#submit');
    await expect(page.locator('#name')).toContainText('Solo Name');
  });
});
