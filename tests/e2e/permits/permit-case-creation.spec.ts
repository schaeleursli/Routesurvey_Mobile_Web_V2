import { test, expect } from './fixtures/global-fixtures';

test('should display permits list page', async ({ dashboard: page }) => {
    await expect(page.locator('.page-header button')).toBeVisible();
});

test('should create a new permit case', async ({ draft: page }) => {
    await expect(page).toHaveURL(/\/permits\/us\/[^/]+$/);
});

test('should display default blocks', async ({ draft: page }) => {
    await expect(page.locator('.block-list-item')).toHaveCount(10);
    await expect(page.locator('.vehicle-load-block')).toBeVisible();
});

test('should show correct initial readiness score', async ({ draft: page }) => {
    await expect(page.locator('.score-value')).toHaveText('0');
});

test('should persist case data after creation', async ({ draft: page }) => {
    await page.reload();
    await expect(page.getByTestId('permits-case-title')).toHaveText('Test permit');
});
