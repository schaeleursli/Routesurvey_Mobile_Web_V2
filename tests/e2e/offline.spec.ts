import { test, expect } from './browser';
import { planRoute } from './plan-route';

test.use({ signedIn: true });
test('should handle route creation attempt when offline', async ({ page }) => {
    await planRoute(page, 'Offline route');
    await page.route('**/PlannedRoutes/AddPlannedRoute', route => route.abort('internetdisconnected'));
    const failed = page.waitForEvent('requestfailed', req => req.url().includes('/AddPlannedRoute'));
    await page.getByText('Save Route', { exact: true }).first().click();
    await failed;
    await expect(page.locator('#surveyName')).toHaveValue('Offline route');
    await expect(page.getByText('Save Route', { exact: true }).first()).toBeEnabled();
});
