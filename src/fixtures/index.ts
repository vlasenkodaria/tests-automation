import { test as base, request } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const USERNAME = process.env.TEST_USERNAME ?? 'pw_auto_daria';
const PASSWORD = process.env.TEST_PASSWORD ?? 'Test@12345!';
const STATE_FILE = path.join(__dirname, '../../.auth/user.json');

export type AuthFixtures = {
  authenticatedPage: ReturnType<typeof base>['_fixtures'] extends infer F ? never : never;
};

// Extends the base test with an authenticatedPage fixture that reuses storageState
export const test = base.extend<{ authenticatedPage: typeof base.prototype }>({
  authenticatedPage: async ({ browser }, use) => {
    // Ensure account exists
    const apiContext = await request.newContext();
    await apiContext.post('https://demoqa.com/Account/v1/User', {
      data: { userName: USERNAME, password: PASSWORD },
    });
    await apiContext.dispose();

    if (!fs.existsSync(STATE_FILE)) {
      fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
      const context = await browser.newContext();
      const page = await context.newPage();
      await page.goto('https://demoqa.com/login');
      await page.fill('#userName', USERNAME);
      await page.fill('#password', PASSWORD);
      await page.click('#login');
      await page.waitForSelector('button:has-text("Logout")', { timeout: 10000 });
      await context.storageState({ path: STATE_FILE });
      await context.close();
    }

    const context = await browser.newContext({ storageState: STATE_FILE });
    const page = await context.newPage();
    await use(page as any);
    await context.close();
  },
});

export { expect } from '@playwright/test';
