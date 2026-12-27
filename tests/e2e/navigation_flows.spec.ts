import { test, expect, signInFixture } from './browser';
import { verifyPage, visit } from './pages';

test.use({ signedIn: true });

test('Dashboard → Routes List navigation', async ({ page }) => {
    await visit(page, '/dashboard');
    await page.locator('a[href="/route-manager"]').first().click();
    await verifyPage(page, '/routes');
});

test('Routes List → Add Route flow', async ({ page }) => {
    await visit(page, '/routes', '/planned-routes/add');
});

test('Planned Routes → Add → Back navigation', async ({ page }) => {
    await visit(page, '/planned-routes', '/planned-routes/add');
    await page.goBack();
    await verifyPage(page, '/planned-routes');
});

test('Admin navigation between pages', async ({ page }) => {
    await visit(page, '/admin/users', '/admin/templates', '/admin/organizations');
});

test('User Profile → Settings navigation', async ({ page }) => {
    await visit(page, '/user/profile', '/user/settings');
});

test('Survey flow: Route → Survey Overview → Report', async ({ page }) => {
    await visit(page, '/planned-routes/888', '/surveys/777/overview', '/surveys/777/report');
});

test('Reporting workflow: Browse Templates → Reporting', async ({ page }) => {
    await visit(page, '/browse-templates', '/reporting');
});

test('Main navigation menu accessibility', async ({ page }) => {
    await visit(page, '/dashboard');
    await expect(page.locator('#sidebar-nav a[href="/planning"]')).toBeVisible();
});

test('Browser back/forward navigation works', async ({ page }) => {
    await visit(page, '/dashboard', '/routes', '/planned-routes');
    await page.goBack();
    await verifyPage(page, '/routes');
    await page.goForward();
    await verifyPage(page, '/planned-routes');
});

test('Direct URL access works for all routes', async ({ page }) => {
    await visit(page, '/dashboard', '/routes', '/planned-routes', '/admin/users', '/user/profile', '/reporting');
});

test('Route with ID parameter loads correctly', async ({ page }) => {
    await visit(page, '/routes/999');
});

test('Testing dashboard navigation flow', async ({ page }) => {
    await visit(page, '/testing', '/testing/e2e', '/testing/visual-regression', '/testing/api-mocks');
});

test('Engineering dashboard navigation flow', async ({ page }) => {
    await visit(page, '/engineering', '/engineering/calculator', '/engineering/permits');
});

test('Admin routes require admin access', async ({ page }) => {
    await signInFixture(page, 'User');
    await page.goto('/testing');
    await verifyPage(page, '/dashboard');
});

test('Auth redirect behavior (logged in user)', async ({ page }) => {
    await page.goto('/login');
    await verifyPage(page, '/dashboard');
});
