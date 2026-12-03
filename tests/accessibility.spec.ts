import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility checks', () => {
  const pages = [
    { name: 'text-box', path: '/text-box' },
    { name: 'radio-button', path: '/radio-button' },
    { name: 'web-tables', path: '/webtables' },
    { name: 'buttons', path: '/buttons' },
    { name: 'modal-dialogs', path: '/modal-dialogs' },
  ];

  for (const { name, path } of pages) {
    test(`${name} page has no critical accessibility violations`, async ({ page }) => {
      await page.goto(path);

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .exclude('#fixedban') // demoqa ad banner
        .analyze();

      // Filter out known demoqa third-party issues; fail only on critical
      const critical = results.violations.filter((v) => v.impact === 'critical');
      expect(critical, `Critical a11y violations on ${name}: ${JSON.stringify(critical, null, 2)}`).toHaveLength(0);
    });
  }
});
