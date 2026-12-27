import { test, expect } from './browser';

test.use({ signedIn: true });
test('Full Survey Lifecycle', async ({ page }) => {
    await page.goto('/surveys/999/overview');
    await page.locator('.point-item').first().click();
    await page.getByText('Edit Details').click();
    await page.locator('.toggle-group button').first().click();
    await page.locator('.edit-mode textarea').fill('Test clearance notes');
    await page.getByText('Save Changes').click();
    await expect(page.locator('.notes-text')).toContainText('Test clearance notes');
    for (const status of ['surveyed', 'reviewed', 'ready']) {
        await page.locator('.status-step-btn[title=' + status + ']').click();
        await expect(page.locator('.status-step-btn.active')).toHaveAttribute('title', status);
    }
    await page.getByTitle(/Next Point/).click();
    await expect(page.locator('.point-item').nth(1)).toHaveClass(/active/);
});
