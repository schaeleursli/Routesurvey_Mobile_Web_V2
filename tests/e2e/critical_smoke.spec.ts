import { test, expect } from './browser';
import { verifyPage, visit } from './pages';

test.use({ signedIn: true });

test('SMOKE: Application loads and renders', async ({ page }) => {
    await page.goto('/');
    await verifyPage(page, '/dashboard');
});

test('SMOKE: User can access dashboard', async ({ page }) => {
    await visit(page, '/dashboard');
    await expect(page.locator('.dashboard')).not.toBeEmpty();
});

test('SMOKE: Route listing workflow', async ({ page }) => {
    await visit(page, '/routes');
    await expect(page.getByText('Port Survey').first()).toBeVisible();
});

test('SMOKE: Planned route creation flow initiation', async ({ page }) => {
    await visit(page, '/planned-routes/add');
    await expect(page.getByText('Save Route').first()).toBeVisible();
});

test('SMOKE: Route detail view loads', async ({ page }) => {
    await visit(page, '/routes/999');
    await expect(page.locator('.maplibregl-map, .leaflet-container, .map-container').first()).toBeVisible();
});

test('SMOKE: Planned route detail with map', async ({ page }) => {
    await visit(page, '/planned-routes/888');
    await expect(page.locator('.leaflet-container')).toBeVisible();
});

test('SMOKE: Survey execution screen loads', async ({ page }) => {
    await visit(page, '/surveys/777/overview');
});

test('SMOKE: Survey report generation access', async ({ page }) => {
    await visit(page, '/surveys/777/report');
    await expect(page.getByText('Preview', { exact: true }).first()).toBeVisible();
});

test('SMOKE: Admin can access user management', async ({ page }) => {
    await visit(page, '/admin/users');
});

test('SMOKE: Admin can access template management', async ({ page }) => {
    await visit(page, '/admin/templates');
});

test('SMOKE: User profile is accessible', async ({ page }) => {
    await visit(page, '/user/profile');
});

test('SMOKE: Settings page loads', async ({ page }) => {
    await visit(page, '/user/settings');
});

test('SMOKE: Reporting hub is functional', async ({ page }) => {
    await visit(page, '/reporting');
    await expect(page.getByText('Port Survey').first()).toBeVisible();
});

test('SMOKE: Template browser loads', async ({ page }) => {
    await visit(page, '/browse-templates');
});

test('SMOKE: PDF viewer is accessible', async ({ page }) => {
    await visit(page, '/pdf-viewer');
});

test('SMOKE: Critical workflow - Dashboard to Route creation', async ({ page }) => {
    await visit(page, '/dashboard', '/planned-routes/add');
});

test('SMOKE: Critical workflow - Route to Survey execution', async ({ page }) => {
    await visit(page, '/routes', '/surveys/777/overview');
});

test('SMOKE: Critical workflow - Survey to Report', async ({ page }) => {
    await visit(page, '/surveys/777/overview', '/surveys/777/report');
});

test('SMOKE: Application state persists across navigation', async ({ page }) => {
    await visit(page, '/dashboard', '/routes', '/dashboard');
    expect((await page.context().cookies()).some(c => c.name === 'l_t')).toBeTruthy();
});
