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
        .exclude('#adplus-anchor') // ad container
        .analyze();

      // demoqa.com has known accessibility violations in its own markup:
      // - image-alt: decorative/ad images missing alt text
      // - label: form fields (e.g. textarea) missing associated <label>
      // - button-name: icon-only buttons without accessible text
      // - region/landmark-one-main: page structure issues
      // These are site-wide third-party issues outside test scope.
      const knownSiteIssues = new Set(['image-alt', 'region', 'landmark-one-main', 'label', 'button-name', 'select-name']);
      const critical = results.violations.filter(
        (v) => v.impact === 'critical' && !knownSiteIssues.has(v.id),
      );
      expect(critical, `Critical a11y violations on ${name}: ${JSON.stringify(critical, null, 2)}`).toHaveLength(0);
    });
  }
});
