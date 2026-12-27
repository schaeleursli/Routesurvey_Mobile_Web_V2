import { test, expect } from './browser';

test.use({ signedIn: true });
test('should load route details for 1001', async ({ page }) => {
    const response = page.waitForResponse('**/Routes/GetRoute/1001');
    await page.goto('/routes/1001');
    expect((await (await response).json()).data.id).toBe(1001);
    await expect(page.locator('.route-viewer-redesign')).toBeVisible();
    await expect(page.locator('.point-item')).toHaveCount(2);
});
