import { test, expect, evidence } from './fixtures/global-fixtures';

test('should display Rolled-up tab with blocking issues', async ({ workspace: page }) => {
    await expect(page.locator('.tab.active')).toHaveText('Rolled-up');
    await expect(page.locator('.required-item.missing')).toHaveCount(2);
});

test('should switch to By Jurisdiction tab and show authority cards', async ({ workspace: page }) => {
    await page.getByText('By Jurisdiction', { exact: true }).click();
    await expect(page.locator('.jurisdiction')).toHaveCount(3);
    await expect(page.locator('.jurisdiction').first()).toContainText('KML');
});

test('should display Next Actions panel with actionable items', async ({ workspace: page }) => {
    await expect(page.locator('.action-item')).toHaveCount(3);
});

test('should focus relevant field when clicking Next Action', async ({ workspace: page }) => {
    await page.locator('.action-item').filter({ hasText: 'KML' }).click();
    await expect(page.getByLabel('KML route file provided')).toBeFocused();
});

test('should show authority decision badges (approved/conditional/pending)', async ({ workspace: page }) => {
    await expect(page.locator('.authority-card .decision')).toHaveText(['conditional', 'approved', 'pending']);
});

test('should update requirements panel when case data changes', async ({ workspace: page }) => {
    await evidence(page);
    await expect(page.locator('.blocking-issue')).toHaveCount(0);
    await expect(page.locator('.conflict-item')).toHaveCount(1);
});

test('should toggle between tabs without losing state', async ({ workspace: page }) => {
    await page.locator('.required-item button').first().click();
    await page.getByText('By Jurisdiction', { exact: true }).click();
    await page.getByText('Rolled-up', { exact: true }).click();
    await expect(page.locator('.rationale-content')).toBeVisible();
});
