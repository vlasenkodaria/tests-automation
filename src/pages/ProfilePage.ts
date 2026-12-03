import { Page, expect } from '@playwright/test';

export class ProfilePage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/profile');
  }

  async expectLoginLink() {
    await expect(this.page.getByRole('link', { name: 'login', exact: true })).toBeVisible();
  }

  async expectLogoutButton() {
    await expect(this.page.getByRole('button', { name: 'Logout' })).toBeVisible({ timeout: 10000 });
  }

  async expectLogoutButtonHidden() {
    await expect(this.page.getByRole('button', { name: 'Logout' })).toBeHidden({ timeout: 10000 });
  }
}
