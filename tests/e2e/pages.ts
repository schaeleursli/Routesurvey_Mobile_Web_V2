import { expect, type Page } from './browser';

// Wait for the lazy route's own view, including on direct navigation and reload.
const views: Record<string, string> = {
    '/login': '.login-form', '/signup': 'input[placeholder="First name"]', '/forgot_password': '#signupForm',
    '/dashboard': '.dashboard', '/routes': '.routes-page', '/routes/999': '.route-viewer-redesign',
    '/planned-routes': '.routes-page', '/planned-routes/add': '.add-planned-route-new',
    '/planned-routes/888': '.add-planned-route-new', '/planned-routes/888/edit': '.add-planned-route-new',
    '/surveys/777/overview': '.survey-context-layout .pane-left',
    '/surveys/777/report': '.survey-context-layout h1',
    '/admin/users': '.users-admin', '/admin/organizations': '.organizations-admin',
    '/admin/tools': '.admin-tools-page', '/admin/templates': '.templates-list-page',
    '/user/profile': '.profile-layout', '/user/settings': '.user-settings',
    '/user/subscription': '.user-subscription', '/user/share_center': '.share-center-wrapper',
    '/reporting': '.reporting', '/browse-templates': '.browse-templates', '/notifications': '.notifications-wrapper',
    '/pdf-viewer': '.pdf-viewer-layout', '/engineering': '.engineering-dashboard',
    '/planning': '.planning-view-wizard', '/testing': '.testing-dashboard',
    '/testing/e2e': '.e2e-test-manager', '/testing/visual-regression': '.visual-regression-view',
    '/testing/api-mocks': '.api-mock-manager', '/engineering/calculator': '.calculation-validator',
    '/engineering/permits': '.permits-engineering'
};

export async function verifyPage(page: Page, path: string) {
    await expect(page).toHaveURL(url => url.pathname === path, { timeout: 15000 });
    await expect(page.locator(views[path]).first()).toBeVisible({ timeout: 15000 });
}
export async function visit(page: Page, ...paths: string[]) {
    for (const path of paths) {
        const response = await page.goto(path);
        expect(response?.status()).toBe(200);
        await verifyPage(page, path === '/route-manager' ? '/routes' : path);
    }
}

// Axe can sample intermediate foreground and background colors during page entry.
export async function settleStyles(page: Page) {
    await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.allSettled(document.getAnimations()
            .filter(animation => animation.effect?.getTiming().iterations !== Infinity)
            .map(animation => animation.finished));
    });
}
