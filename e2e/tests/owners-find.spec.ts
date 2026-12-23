import { test, expect } from '@playwright/test';

test.describe('EPMCDMETST-83157: Find Owners Clear & Invalid Page Redirect', () => {
  test('Clear link is visible and resets the form without submitting', async ({ page }) => {
    await page.goto('/owners/find');
    const lastNameInput = page.locator('input[name="lastName"]');
    const clearLink = page.getByRole('link', { name: 'Clear' });

    await expect(clearLink).toBeVisible();
    await lastNameInput.fill('Franklin');
    await clearLink.click();

    await expect(page).toHaveURL(/\/owners\/find$/);
    await expect(lastNameInput).toHaveValue('');
  });

  test('Invalid page=0 preserves lastName on redirect', async ({ page }) => {
    await page.goto('/owners?page=0&lastName=Davis');
    await expect(page).toHaveURL(/\/owners\?page=1&lastName=Davis/);
  });

  test('Out-of-bounds page=99 preserves lastName on redirect', async ({ page }) => {
    await page.goto('/owners?page=99&lastName=Davis');
    await expect(page).toHaveURL(/\/owners\?page=1&lastName=Davis/);
  });

  test('Invalid page=0 without lastName stays unfiltered', async ({ page }) => {
    await page.goto('/owners?page=0');
    await expect(page).toHaveURL(/\/owners\?page=1$/);
  });
});
