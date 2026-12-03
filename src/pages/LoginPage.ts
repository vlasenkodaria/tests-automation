import { Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/login');
  }

  async login(username: string, password: string) {
    await this.page.fill('#userName', username);
    await this.page.fill('#password', password);
    await this.page.click('#login');
  }

  async expectLoggedIn() {
    await expect(this.page.getByRole('button', { name: 'Logout' })).toBeVisible({ timeout: 10000 });
  }

  async expectUsernameDisplayed(username: string) {
    await expect(this.page.locator('#userName-value')).toContainText(username);
  }

  async logout() {
    await this.page.getByRole('button', { name: 'Logout' }).click();
  }
}
