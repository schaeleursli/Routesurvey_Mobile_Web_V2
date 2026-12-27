import { settleStyles } from './pages';
import { planRoute } from './plan-route';
import { test, expect, login, signInFixture, type Page } from './browser';
import AxeBuilder from '@axe-core/playwright';

test.describe('Release Candidate Smoke Test', () => {

    test.beforeEach(async ({ page }) => {
        // If in Mock Mode, rely on MSW (service worker) instead of Playwright intercepts
        if (process.env.VITE_APP_MODE === 'mock') {
            return;
        }

        // Mock CSRF Token
        await page.route('**/api/Security/csrf-token', async route => {
            await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ token: 'mock-csrf-token' }) });
        });

        // Mock Auth Status (Unauthenticated by default for smoke)
        await page.route('**/api/Auth/status', async route => {
            await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ isAuthenticated: false }) });
        });

        // Mock Config
        await page.route('**/api/Config/client', async route => {
            await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ features: {} }) });
        });

        // Mock User Trail (Not Expired = Full Access)
        await page.route('**/api/Users/IsUserTrailExpired/*', async route => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ result: true, data: false, remainingDays: 30 })
            });
        });

        // Mock Subscription (Active)
        await page.route('**/api/SubscriptionPlans/GetActiveSubscription', async route => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    result: true,
                    data: { planData: JSON.stringify({ name: 'Pro', features: ['manual_routes'] }) }
                })
            });
        });
    });

    test('01. App boots without console errors', async ({ page }: { page: Page }) => {
        const consoleErrors: string[] = [];
        page.on('console', msg => {
            if (msg.type() === 'error') consoleErrors.push(msg.text());
        });

        await page.goto('/', { waitUntil: 'networkidle' });

        await expect(page.locator('.login-form')).toBeVisible();
        await settleStyles(page);
        const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
        expect(audit.violations).toEqual([]);
        expect(consoleErrors).toEqual([]);
    });

    test('02. Auth: Login -> Logout', async ({ page }) => {
        await login(page);
        await page.locator('.user-menu-btn').click();
        await page.locator('.user-menu .dropdown-item').filter({ hasText: /log.?out|sign out/i }).click();
        await expect(page.locator('.login-form')).toBeVisible();
        await page.goto('/dashboard');
        await expect(page).toHaveURL(/\/login/);
    });

    async function openRoutes(page: Page) {
        await page.addInitScript(() => {
            localStorage.setItem('disclaimerAcceptedVersion', '2026-01-30-v1');
            localStorage.setItem('rs_onboarding_completed', 'true');
            localStorage.setItem('rs_onboarding_version', '1');
            document.cookie = 'l_t=route-fixture; path=/';
            document.cookie = 'login_user_id=123; path=/';
        });
        const routes = [
            { id: 1, name: 'Zurich', start: 'Depot', end: 'Warehouse' },
            { id: 2, name: 'Basel', start: 'Harbour', end: 'Terminal' }
        ];
        await page.route('**/Users/GetUserData/123', route => route.fulfill({
            json: { result: true, userData: { id: 123, role: 'Viewer' } }
        }));
        await page.route('**/Users/IsUserTrailExpired/123', route => route.fulfill({
            json: { result: true, data: false, remainingDays: 30 }
        }));
        await page.route('**/Subscription/GetActiveSubscription/123', route => route.fulfill({
            json: { result: true, data: { planData: JSON.stringify({ name: 'Pro', features: ['free_surveys'] }) } }
        }));
        await page.route('**/Routes/GetUserRoutesPaginated', route => route.fulfill({
            json: { result: true, data: routes }
        }));
        await page.route('**/Routes/GetRoute/1', route => route.fulfill({
            json: { result: true, data: { ...routes[0], points: [] } }
        }));
        await page.goto('/routes', { waitUntil: 'domcontentloaded' });
        await expect(page.locator('.routes-list .route-title')).toHaveText(['Zurich', 'Basel']);
    }

    test('03. Route list can switch between rows and cards', async ({ page }) => {
        await openRoutes(page);
        await page.getByTitle('Card View').click();
        await expect(page.locator('.cards-grid')).toContainText('Basel');
        await page.getByTitle('Select Route Context').first().click();
        await page.getByTitle('List View').click();
        await expect(page.getByRole('checkbox', { name: 'Select Zurich' })).toBeChecked();
    });

    test('04. Search by location and preserve sort order when clearing the filter', async ({ page }) => {
        await openRoutes(page);
        const search = page.getByRole('searchbox', { name: 'Search this page of routes' });
        const titles = page.locator('.routes-list .route-title');
        await page.getByRole('button', { name: 'Sort this page by route name' }).click();
        await expect(titles).toHaveText(['Basel', 'Zurich']);
        await search.fill('DEPOT');
        await expect(titles).toHaveText(['Zurich']);
        await search.clear();
        await expect(titles).toHaveText(['Basel', 'Zurich']);
    });

    test('05. Open Route Detail', async ({ page }) => {
        await openRoutes(page);
        await page.getByText('Zurich', { exact: true }).click();
        await expect(page).toHaveURL(/\/routes\/1$/);
        await expect(page.locator('.route-viewer-redesign')).toBeVisible();
    });

    test('06. Primary actions require a selected route', async ({ page }) => {
        await openRoutes(page);
        const actions = page.locator('.selection-actions-bar');
        await expect(actions).toBeHidden();
        const checkbox = page.locator('.routes-list input[type=checkbox]').first();
        await checkbox.check();
        await expect(actions).toBeVisible();
        await checkbox.uncheck();
        await expect(actions).toBeHidden();
    });

    test('07. Create a route with manually selected map points', async ({ page }) => {
        await signInFixture(page);
        await planRoute(page, 'Manual survey');
        const request = page.waitForRequest('**/PlannedRoutes/AddPlannedRoute');
        await page.getByText('Save Route', { exact: true }).first().click();
        const data = JSON.parse((await request).postDataJSON().Data);
        expect(data.SurveyName).toBe('Manual survey');
        expect(data.SurveyStart).toBeTruthy();
        expect(data.SurveyEnd).toBeTruthy();
    });

    test('08. Saved planned route returns to the route list', async ({ page }) => {
        await signInFixture(page);
        await planRoute(page, 'Planned survey');
        await page.getByText('Save Route', { exact: true }).first().click();
        await expect(page).toHaveURL(/\/planned-routes$/);
        await expect(page.getByText('Planned survey').first()).toBeVisible();
    });

    test('09. Viewers cannot enter the administrator test manager', async ({ page }) => {
        await openRoutes(page);
        await page.goto('/testing/e2e');
        await expect(page).toHaveURL(/\/dashboard$/);
    });

});
