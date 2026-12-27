import { test, expect } from './fixtures/global-fixtures';

test('should jump to field when clicking missing Required Item', async ({ workspace: page }) => {
    await page.locator('.required-item').first().click();
    await expect(page.getByLabel('KML route file provided')).toBeFocused();
});

test('should scroll to field that is off-screen', async ({ workspace: page }) => {
    await page.setViewportSize({ width: 1200, height: 440 });
    await page.locator('.blocking-issue').last().click();
    await expect(page.getByLabel('Clearance evidence provided')).toBeInViewport();
});

test('should highlight field temporarily after jump', async ({ workspace: page }) => {
    await page.locator('.required-item').first().click();
    await expect(page.locator('.permit-highlight')).toBeVisible();
    await expect(page.locator('.permit-highlight')).toHaveCount(0);
});

test('should work with nested field paths', async ({ workspace: page }) => {
    await page.locator('.required-item').last().click();
    await expect(page.getByPlaceholder('Name', { exact: true })).toBeFocused();
});

test('should handle multiple jumps in sequence', async ({ workspace: page }) => {
    for (const issue of await page.locator('.blocking-issue').all()) {
        await issue.click();
        await expect(page.locator('.permit-highlight')).toBeFocused();
        await expect(page.locator('.permit-highlight')).toHaveCount(1);
    }
});
