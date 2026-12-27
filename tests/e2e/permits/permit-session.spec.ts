import { test, expect } from './fixtures/global-fixtures';

test('a READY permit cannot export until engineering status is verified', async ({ dashboard: page }) => {
    let checks = 0;
    await page.route('**/engineering-status', route => {
        checks++;
        if (checks === 1) return route.fulfill({ json: { message: 'Service unavailable' } });
        return route.fallback();
    });
    await page.locator('.permits-list a').last().click();
    await expect(page.getByTestId('permits-workspace').getByTestId('permits-status-badge')).toHaveText('READY');
    await expect(page.getByTestId('permits-export-btn')).toBeDisabled();
    await expect(page.getByText(/Engineering status is unavailable/)).toBeVisible();
    await page.getByRole('button', { name: 'Retry status' }).click();
    await expect(page.getByTestId('permits-export-btn')).toBeEnabled();
    expect(checks).toBe(2);
});
