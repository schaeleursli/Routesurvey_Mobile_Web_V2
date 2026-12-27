import { test, expect, loginToApp } from './fixtures/global-fixtures';

test('should navigate to project permits dashboard', async ({ dashboard: page }) => {
    await expect(page.locator('.permits-list')).toBeVisible();
});

test('should display cases list with correct count', async ({ dashboard: page }) => {
    await expect(page.locator('.permits-list .card')).toHaveCount(2);
});

test('should show status pills (blocked + ready)', async ({ dashboard: page }) => {
    await expect(page.getByTestId('permits-status-badge')).toHaveText(['BLOCKED', 'READY']);
});

test('should open blocked case and verify workspace loaded', async ({ dashboard: page }) => {
    await page.locator('.permits-list a').first().click();
    await expect(page.getByTestId('permits-workspace').getByTestId('permits-status-badge')).toHaveText('BLOCKED');
    await expect(page.getByTestId('permits-block-editor')).toBeVisible();
});

test('should display readiness scores', async ({ dashboard: page }) => {
    await expect(page.getByTestId('permits-readiness-score')).toHaveText(['62%', '98%']);
});

test('should handle empty state when no cases exist', async ({ page, mode, projectId }) => {
    await loginToApp(page, mode);
    await page.route(`**/projects/${projectId}/permit-cases`, route => route.fulfill({ json: [] }));
    await page.goto(`/projects/${projectId}/permits`);
    await expect(page.locator('.empty-state')).toBeVisible();
    await expect(page.locator('.permits-list')).toHaveCount(0);
});
