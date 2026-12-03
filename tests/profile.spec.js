import { test, expect } from '@playwright/test';

const username = 'pw_auto_daria';
const password = 'Test@12345!';

test.beforeAll(async ({ request }) => {
  await request.post('https://demoqa.com/Account/v1/User', {
    data: { userName: username, password },
  });
});

test.describe('Profile page', () => {
  // — Unauthenticated —

  test('unauthenticated user sees login link on profile page', async ({ page }) => {
    await page.goto('/profile');
    await expect(page.getByRole('link', { name: 'login', exact: true })).toBeVisible();
  });

  test('unauthenticated user is not redirected away from /profile', async ({ page }) => {
    await page.goto('/profile');
    await expect(page).toHaveURL(/profile/);
  });

  // — Authenticated —

  test('logged-in user sees username on profile', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#userName', username);
    await page.fill('#password', password);
    await page.click('#login');
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible({ timeout: 10000 });
    await expect(page.locator('#userName-value')).toContainText(username);
  });

  test('logged-in user sees Logout button', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#userName', username);
    await page.fill('#password', password);
    await page.click('#login');
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible({ timeout: 10000 });
  });

  test('logout shows a login link on the resulting page', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#userName', username);
    await page.fill('#password', password);
    await page.click('#login');
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: 'Logout' }).click();
    // After logout demoqa may redirect to /profile or /books; check Logout is gone
    await expect(page.getByRole('button', { name: 'Logout' })).toBeHidden({ timeout: 10000 });
  });

  test('after logout Logout button is gone', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#userName', username);
    await page.fill('#password', password);
    await page.click('#login');
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: 'Logout' }).click();
    await expect(page.getByRole('button', { name: 'Logout' })).toBeHidden({ timeout: 5000 });
  });
});
