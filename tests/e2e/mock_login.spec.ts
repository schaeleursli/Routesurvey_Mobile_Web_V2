import { test, expect, login } from './browser';

test('Mock login establishes a persistent session', async ({ page }) => {
    await login(page);
    await page.reload();
    await expect(page.locator('.dashboard')).toBeVisible();
    expect((await page.context().cookies()).some(cookie => cookie.name === 'l_t')).toBe(true);
});
