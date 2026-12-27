import { test, expect } from './browser';

test.use({ signedIn: true });
test('Survey Layout loads correctly', async ({ page }) => {
    await page.goto('/surveys/999/overview');
    await expect(page.locator('.pane-left')).toBeVisible();
    await expect(page.locator('.pane-center')).toBeVisible();
    await expect(page.locator('.point-item')).toHaveCount(2);
});

test('Map and List Synchronization', async ({ page }) => {
    await page.goto('/surveys/999/overview');
    await page.locator('.point-item').last().click();
    await expect(page.locator('.point-item').last()).toHaveClass(/active/);
    await expect(page.locator('.point-detail-drawer')).toBeVisible();
    await expect(page.locator('.pane-center canvas').first()).toBeVisible();
});
