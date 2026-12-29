import { test, expect, Page } from '@playwright/test';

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

test.describe('EPMCDMETST-84655: Owners sorting', () => {
  const firstRowName = (page: Page) => page.locator('#owners tbody tr').first().locator('td').first();
  const firstRowCity = (page: Page) => page.locator('#owners tbody tr').first().locator('td').nth(2);

  test('Sort by name ascending orders by last name', async ({ page }) => {
    await page.goto('/owners?sort=name,asc');
    await expect(page.locator('#sort')).toHaveValue('name,asc');
    await expect(firstRowName(page)).toHaveText('Jeff Black');
  });

  test('Sort by name descending orders by last name', async ({ page }) => {
    await page.goto('/owners?sort=name,desc');
    await expect(firstRowName(page)).toHaveText('David Schroeder');
  });

  test('Sort by city descending orders by city', async ({ page }) => {
    await page.goto('/owners?sort=city,desc');
    await expect(firstRowCity(page)).toHaveText('Windsor');
  });

  test('Sort selector applies the chosen sort', async ({ page }) => {
    await page.goto('/owners?page=1');
    await page.locator('#sort').selectOption('city,asc');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page).toHaveURL(/sort=city(,|%2C)asc/);
    await expect(page.locator('#sort')).toHaveValue('city,asc');
    await expect(firstRowCity(page)).toHaveText('Madison');
  });

  test('Pagination links preserve sort', async ({ page }) => {
    await page.goto('/owners?sort=name,asc');
    await page.locator('a.fa-step-forward').click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page).toHaveURL(/sort=name(,|%2C)asc/);
    await expect(page.locator('#sort')).toHaveValue('name,asc');
  });

  test('Invalid page redirect preserves lastName and sort', async ({ page }) => {
    await page.goto('/owners?page=0&lastName=Davis&sort=name,desc');
    await expect(page).toHaveURL(/\/owners\?page=1&lastName=Davis&sort=name(,|%2C)desc/);
  });

  test('Malformed sort is ignored', async ({ page }) => {
    await page.goto('/owners?sort=telephone,asc');
    await expect(page.locator('#sort')).toHaveValue('');
    await expect(page.locator('#owners tbody tr')).toHaveCount(5);
  });
});
