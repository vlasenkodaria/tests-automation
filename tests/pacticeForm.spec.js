import { test, expect } from '@playwright/test';

test.describe('Automation Practice Form', () => {
  // — Positive: full valid submission —

  test('submit all fields and verify confirmation modal', async ({ page }) => {
    await page.goto('/automation-practice-form');
    await page.fill('#firstName', 'Daria');
    await page.fill('#lastName', 'Vlasenko');
    await page.fill('#userEmail', 'daria@example.com');
    await page.click('label[for="gender-radio-2"]'); // Female
    await page.fill('#userNumber', '1234567890');

    await page.click('#dateOfBirthInput');
    await page.selectOption('.react-datepicker__month-select', '5'); // June (0-indexed)
    await page.selectOption('.react-datepicker__year-select', '1995');
    await page.click('.react-datepicker__day--015:not(.react-datepicker__day--outside-month)');
    // Click outside / press Escape to ensure datepicker closes
    await page.keyboard.press('Escape');
    await page.locator('.react-datepicker').waitFor({ state: 'detached' }).catch(() => {});

    await page.fill('#subjectsInput', 'Maths');
    // Click the first autocomplete option rather than pressing Enter — more reliable in headless
    await page.waitForSelector('.subjects-auto-complete__option', { timeout: 5000 }).catch(() => {});
    const subjectOption = page.locator('.subjects-auto-complete__option').first();
    if (await subjectOption.isVisible()) {
      await subjectOption.click();
    } else {
      await page.keyboard.press('Enter');
    }
    await page.waitForTimeout(300);

    await page.click('label[for="hobbies-checkbox-1"]'); // Sports

    await page.setInputFiles('#uploadPicture', {
      name: 'photo.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('test file content'),
    });

    await page.fill('#currentAddress', 'Frankfurt, Germany');

    await page.locator('#state').click();
    await page.waitForSelector('[class*="option"]', { timeout: 5000 });
    await page.getByText('NCR', { exact: true }).first().click();
    await page.locator('#city').click();
    await page.waitForSelector('[class*="option"]', { timeout: 5000 });
    await page.getByText('Delhi', { exact: true }).first().click();

    await page.click('#submit');

    const modal = page.locator('.modal-content');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Daria Vlasenko');
    await expect(modal).toContainText('daria@example.com');
    await expect(modal).toContainText('Female');
    await expect(modal).toContainText('1234567890');
    await expect(modal).toContainText('15 June,1995');
    await expect(modal).toContainText('Maths');
    await expect(modal).toContainText('Sports');
    await expect(modal).toContainText('Frankfurt, Germany');
    await expect(modal).toContainText('NCR Delhi');
  });

  test('confirmation modal can be closed', async ({ page }) => {
    await page.goto('/automation-practice-form');
    await page.fill('#firstName', 'Daria');
    await page.fill('#lastName', 'Vlasenko');
    await page.click('label[for="gender-radio-1"]'); // Male
    await page.fill('#userNumber', '1234567890');
    await page.click('#submit');
    const modal = page.locator('.modal-content');
    await expect(modal).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden({ timeout: 5000 });
  });

  // — Negative: required field validation —

  test('submit without first name prevents submission', async ({ page }) => {
    await page.goto('/automation-practice-form');
    await page.fill('#lastName', 'Vlasenko');
    await page.click('label[for="gender-radio-1"]');
    await page.fill('#userNumber', '1234567890');
    await page.click('#submit');
    // Modal should not appear; firstName is required
    await expect(page.locator('.modal-content')).toBeHidden();
    await expect(page.locator('#firstName')).toHaveCSS('border-color', 'rgb(220, 53, 69)');
  });

  test('submit without gender prevents submission', async ({ page }) => {
    await page.goto('/automation-practice-form');
    await page.fill('#firstName', 'Daria');
    await page.fill('#lastName', 'Vlasenko');
    await page.fill('#userNumber', '1234567890');
    await page.click('#submit');
    await expect(page.locator('.modal-content')).toBeHidden();
  });

  test('submit with phone number shorter than 10 digits prevents submission', async ({ page }) => {
    await page.goto('/automation-practice-form');
    await page.fill('#firstName', 'Daria');
    await page.fill('#lastName', 'Vlasenko');
    await page.click('label[for="gender-radio-2"]');
    await page.fill('#userNumber', '12345'); // too short
    await page.click('#submit');
    await expect(page.locator('.modal-content')).toBeHidden();
  });

  // — Field interaction —

  test('male gender radio can be selected', async ({ page }) => {
    await page.goto('/automation-practice-form');
    await page.click('label[for="gender-radio-1"]');
    await expect(page.locator('#gender-radio-1')).toBeChecked();
  });

  test('hobbies checkboxes are independent', async ({ page }) => {
    await page.goto('/automation-practice-form');
    await page.click('label[for="hobbies-checkbox-1"]'); // Sports
    await page.click('label[for="hobbies-checkbox-2"]'); // Reading
    await expect(page.locator('#hobbies-checkbox-1')).toBeChecked();
    await expect(page.locator('#hobbies-checkbox-2')).toBeChecked();
    await expect(page.locator('#hobbies-checkbox-3')).not.toBeChecked();
  });
});
