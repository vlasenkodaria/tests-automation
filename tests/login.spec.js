import { test, expect } from '@playwright/test';

const username = 'pw_auto_daria';
const password = 'Test@12345!';

test.beforeAll(async ({ request }) => {
  await request.post('https://demoqa.com/Account/v1/User', {
    data: { userName: username, password },
  });
});

test.describe('Login page', () => {
  // — Positive —

  test('login with valid credentials shows Logout button', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#userName', username);
    await page.fill('#password', password);
    await page.click('#login');
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible({ timeout: 10000 });
  });

  test('after login the username is displayed on profile', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#userName', username);
    await page.fill('#password', password);
    await page.click('#login');
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible({ timeout: 10000 });
    await expect(page.locator('#userName-value')).toContainText(username);
  });

  // — Negative —

  test('wrong password shows invalid credentials error', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#userName', username);
    await page.fill('#password', 'WrongPass!99');
    await page.click('#login');
    await expect(page.locator('#name')).toContainText('Invalid username or password!');
  });

  test('wrong username shows invalid credentials error', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#userName', 'nonexistent_user_xyz');
    await page.fill('#password', password);
    await page.click('#login');
    await expect(page.locator('#name')).toContainText('Invalid username or password!');
  });

  test('clicking login with empty fields keeps user on login page', async ({ page }) => {
    await page.goto('/login');
    await page.click('#login');
    // No redirect on empty submit — stays at /login
    await expect(page).toHaveURL(/login/);
    await expect(page.getByRole('button', { name: 'Logout' })).toBeHidden();
  });

  test('SQL injection in username does not break the page', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#userName', "' OR '1'='1");
    await page.fill('#password', "' OR '1'='1");
    await page.click('#login');
    await expect(page.locator('#name')).toContainText('Invalid username or password!');
  });

  test('XSS payload in username does not execute script', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#userName', '<script>alert(1)</script>');
    await page.fill('#password', 'anything');
    await page.click('#login');
    // Page must still be intact, no alert
    await expect(page.locator('#name')).toContainText('Invalid username or password!');
  });

  test('login page has username and password fields', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('#userName')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('#login')).toBeVisible();
  });
});
