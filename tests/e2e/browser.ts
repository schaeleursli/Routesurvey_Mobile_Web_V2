import { createRequire } from 'node:module';
import { test as base, type Page, type Route } from '@playwright/test';
import { MOCK_PLANNED_ROUTES } from '../../src/mocks/mock_planned_routes.js';
import { MOCK_TEMPLATES } from '../../src/mocks/mock_templates.js';

export { expect, type Page, type Route } from '@playwright/test';

export async function signInFixture(page: Page, role = 'Admin') {
    await page.context().addCookies(['l_t', 'login_user_id'].map(name => ({
        name, value: name === 'l_t' ? 'local-browser-fixture' : '999',
        domain: new URL(test.info().project.use.baseURL!).hostname, path: '/'
    })));
    await page.route('**/Users/GetUserData*/*', route => profile(route, role));
}

const user = {
    id: 999, firstName: 'Test', lastName: 'Surveyor', email: 'test@example.com',
    onboarding_completed_at: '2026-01-01', imperial: false
};
function profile(route: Route, role: string) {
    const data = { ...user, role, type: role };
    return route.fulfill({ json: { result: true, data, userData: data } });
}

export const survey = {
    id: 999, name: 'Port Survey', title: 'Port Survey', start: 'Port', end: 'Depot',
    distance: 12500, status: 'surveyed', dateAdded: '2026-01-02T09:00:00Z',
    pointsData: [
        { id: 1, type: 'bridge', address: 'Bridge A', distance_m: 100, lat: 47.37, lng: 8.54 },
        { id: 2, type: 'road', address: 'Depot', distance_m: 500, lat: 47.39, lng: 8.57 }
    ]
};

async function localRequest(route: Route, origin: string, templates: Map<string, Record<string, unknown>>) {
    const request = route.request();
    const url = new URL(request.url());
    if (url.protocol === 'file:' || url.protocol === 'data:') return route.continue();
    if (url.hostname === 'nominatim.openstreetmap.org' && url.pathname === '/reverse') {
        return route.fulfill({ json: { display_name: 'Test location ' + url.searchParams.get('lat'), address: {} } });
    }
    if (url.hostname === 'router.project-osrm.org' && url.pathname.startsWith('/route/v1/driving/')) {
        const [a, b] = url.pathname.split('/').pop()!.split(';').map(pair => pair.split(',').map(Number));
        const coordinates = [a, [a[0], b[1]], b];
        return route.fulfill({ json: { routes: [{ geometry: { coordinates }, distance: 1400, duration: 140 }] } });
    }
    if (url.hostname === 'unpkg.com' && /^\/leaflet@1\.9\.4\/dist\/leaflet\.(css|js)$/.test(url.pathname)) {
        return route.fulfill({ path: createRequire(import.meta.url).resolve('leaflet/dist/' + url.pathname.split('/').pop()) });
    }
    if (url.origin !== origin) {
        // No external tile, telemetry, font or production API requests during local tests.
        if (request.resourceType() === 'image' || url.hostname.endsWith('tile.openstreetmap.org')) return route.fulfill({
            contentType: 'image/png',
            body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64')
        });
        if (['stylesheet', 'script', 'font'].includes(request.resourceType())) return route.fulfill({ status: 204 });
        return route.abort('blockedbyclient');
    }
    if (request.resourceType() === 'document' && !url.pathname.startsWith('/api/') && !url.pathname.includes('.')) {
        // The CDN stylesheet has an integrity check. Omit it in isolated runs instead of serving corrupt CSS.
        const response = await route.fetch();
        const body = (await response.text()).replace(/<link[^>]+(?:use\.fontawesome\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]+>/g, '');
        return route.fulfill({ response, body });
    }
    if (!url.pathname.startsWith('/api/')) return route.continue();

    const path = url.pathname.slice(5);
    const ok = (data: unknown, fields = {}) => route.fulfill({ json: { result: true, data, ...fields } });
    if (path === 'Security/csrf-token') return route.fulfill({ json: { token: 'local-csrf' } });
    if (path === 'Users/CheckMfaStatus') return ok({ hasMfa: false });
    if (path === 'Users/LoginMain') return route.fulfill({ json: { result: true, token: 'local-session', uid: 999, email: user.email } });
    if (path === 'Users/CompleteOnboarding') return ok(true);
    if (path.startsWith('Users/GetUserData')) return profile(route, 'Admin');
    if (path.startsWith('Users/IsUserTrailExpired')) return ok(false, { remainingDays: 30 });
    if (path.startsWith('Subscription/GetActiveSubscription')) {
        return ok({ planData: JSON.stringify({ name: 'Pro', features: ['free_surveys', 'manual_routes', 'planning', 'template_library'] }) });
    }
    if (path.startsWith('Mfa/Status/')) return ok({ isEnabled: true });
    if (path.startsWith('OrganizationsAdmin/Get')) return ok([]);
    if (path.startsWith('Stats/GetAllStats')) return ok({ totalRoutes: 1, totalReports: 0 });
    if (path === 'Routes/GetUserRoutesPaginated') return ok([survey], { pagination: { CurrentPage: 1, TotalPages: 1, TotalCount: 1 } });
    if (path.startsWith('Routes/GetUserRoutes/')) return ok([survey]);
    if (path.startsWith('Routes/GetRoute/')) return ok({ ...survey, id: Number(path.split('/').pop()) });
    const plan = { ...MOCK_PLANNED_ROUTES[0], id: 888 };
    const record = { id: 888, data: JSON.stringify(plan) };
    if (path.startsWith('PlannedRoutes/GetUserPlannedRoutes')) return ok([record]);
    if (path.startsWith('PlannedRoutes/GetPlannedRoute/')) return ok(record);
    if (path === 'Templates/AddTemplate' || path === 'Templates/UpdateTemplate') {
        const body = request.postDataJSON();
        const id = body.id ?? 'tpl_' + (templates.size + 1);
        const stored = { status: 'draft', version: 1, ...templates.get(id), ...body, id };
        templates.set(id, stored);
        return ok(stored);
    }
    if (path.startsWith('Templates/GetTemplate/')) return ok(templates.get(path.split('/').pop()!));
    if (/^Templates\/Get(User)?Templates/.test(path)) return ok(MOCK_TEMPLATES);
    if (/^(Notifications|ReportGenerations|Obstructions|Observations|Subscription|UsersAdmin|Organizations|Share|Templates|Reports)\/Get/.test(path)) return ok([]);
    return route.fulfill({ status: 404, json: { detail: 'No local fixture for ' + path } });
}

export const test = base.extend<{ signedIn: boolean }>({
    signedIn: [false, { option: true }],
    page: async ({ page, baseURL, signedIn }, use) => {
        if (!baseURL) throw new Error('Local app URL required');
        const { origin, hostname } = new URL(baseURL);
        if (!['localhost', '127.0.0.1'].includes(hostname)) throw new Error('Mock tests require a local server');
        const templates = new Map<string, Record<string, unknown>>();
        await page.context().route('**/*', route => localRequest(route, origin, templates));
        await page.addInitScript(() => {
            sessionStorage.setItem('rs.publicMapLookups', 'yes');
            localStorage.setItem('rs_onboarding_completed', 'true');
            localStorage.setItem('rs_onboarding_version', '1');
            localStorage.setItem('disclaimerAcceptedVersion', '2026-01-30-v1');
        });
        if (signedIn) await signInFixture(page);
        await use(page);
    }
});

export async function login(page: Page) {
    await page.goto('/login');
    const form = page.locator('.login-form');
    await form.locator('input[type=email]').fill(user.email);
    await form.locator('input[type=password]').fill('local-fixture-only');
    await form.locator('button[type=submit]').click();
    await page.waitForURL('**/dashboard');
}
