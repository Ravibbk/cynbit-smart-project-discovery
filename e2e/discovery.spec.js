import { expect, test } from '@playwright/test';

test.describe('Smart Project Discovery end-to-end flow', () => {
  test('completes 4-step flow, preserves answers on Back, and verifies Admin triage', async ({
    page,
  }, testInfo) => {
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /Tell us what you're trying to solve/i })
    ).toBeVisible();

    if (testInfo.project.name === 'mobile-chromium') {
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow).toBe(false);

      await page.getByRole('button', { name: /open navigation menu/i }).click();
      await expect(page.getByRole('button', { name: /close navigation menu/i })).toBeVisible();
      await page.getByRole('button', { name: /close navigation menu/i }).click();
    }

    await page.getByRole('link', { name: /start project discovery/i }).first().click();
    await expect(page).toHaveURL(/\/discover$/);

    // Step 1: Goal
    await expect(
      page.getByRole('heading', { name: /What are you trying to accomplish/i })
    ).toBeVisible();
    await page.getByText('Automate a repetitive process').click();
    await page.getByRole('button', { name: /next step/i }).click();

    // Step 2: Problem (verify validation then valid input)
    const step2Heading = page.getByRole('heading', {
      name: /Describe the problem in your own words/i,
    });
    await expect(step2Heading).toBeVisible();
    await expect(step2Heading).toBeFocused();

    await page.getByRole('textbox').fill('Too short');
    await page.getByRole('button', { name: /next step/i }).click();
    await expect(page.getByText(/at least 30 characters/i)).toBeVisible();

    const problemText =
      'Our sales team spends hours copying inbound WhatsApp and email leads into Zoho CRM and Excel sheets.';
    await page.getByRole('textbox').fill(problemText);
    await page.getByRole('button', { name: /next step/i }).click();

    // Step 3: Situation + verify Back preserves answers
    await expect(
      page.getByRole('heading', { name: /Tell us about your current setup/i })
    ).toBeVisible();
    await page.getByRole('button', { name: /back/i }).click();
    await expect(page.getByRole('textbox')).toHaveValue(problemText);
    await page.getByRole('button', { name: /next step/i }).click();

    await page.getByText('Yes, we do').click();
    await page.getByLabel(/current tools or platform/i).fill('Zoho CRM + Excel');
    await page.getByLabel(/company size/i).selectOption('11-50');
    await page.getByLabel(/expected timeline/i).selectOption('1-3-months');
    await page.getByRole('button', { name: /next step/i }).click();

    // Step 4: Contact
    await expect(
      page.getByRole('heading', { name: /Where should we send your brief/i })
    ).toBeVisible();

    const uniqueEmail = `e2e-${testInfo.project.name}-${Date.now()}@example.com`;
    await page.getByLabel(/full name/i).fill('Ananya Verma');
    await page.getByLabel(/work email/i).fill(uniqueEmail);
    await page.getByLabel(/^company$/i).fill('Verma Supply Co');
    await page.getByRole('button', { name: /generate project brief/i }).click();

    // Result Screen
    await expect(
      page.getByText(/Your brief has been saved for the Cynbit team to review/i)
    ).toBeVisible();
    await expect(page.getByText(/Suggested Approach/i)).toBeVisible();

    // Verify record appears in /admin
    await page.goto('/admin');
    await page.getByLabel(/admin password/i).fill('e2e-admin-password');
    await page.getByRole('button', { name: /sign in/i }).click();

    await expect(page.getByText('Verma Supply Co').first()).toBeVisible();
    await expect(page.getByText(uniqueEmail).first()).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });
});
