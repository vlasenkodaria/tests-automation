import { Page, expect } from '@playwright/test';

export class BooksPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/books');
  }

  async search(term: string) {
    await this.page.fill('#searchBox', term);
  }

  async getRowCount(): Promise<number> {
    return this.page.locator('.rt-tr-group').count();
  }

  async expectBookVisible(title: string) {
    await expect(this.page.getByText(title)).toBeVisible({ timeout: 10000 });
  }

  async expectBookHidden(title: string) {
    await expect(this.page.getByText(title)).toBeHidden();
  }

  async clickBook(title: string) {
    await this.page.getByText(title).click();
  }
}
