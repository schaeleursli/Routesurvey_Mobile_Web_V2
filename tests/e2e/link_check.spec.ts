import { test, expect, signInFixture } from './browser';
import { visit } from './pages';

const routesToCheck = [
    { path: '/dashboard', name: 'Dashboard' },
    { path: '/routes', name: 'Routes' },
    { path: '/route-manager', name: 'Legacy route redirect' },
    { path: '/admin/users', name: 'Users Admin' },
    { path: '/reporting', name: 'Reporting' },
    { path: '/browse-templates', name: 'Browse Templates' },
    { path: '/admin/templates', name: 'Manage Templates' },
    { path: '/notifications', name: 'Notifications' },
    { path: '/admin/organizations', name: 'Organizations Admin' },
    { path: '/user/profile', name: 'User Profile' },
    { path: '/planning', name: 'Planning Tool' },
    { path: '/engineering', name: 'Transport Engineering' },
    { path: '/pdf-viewer', name: 'PDF Viewer' }
];

for (const route of routesToCheck) {
    test(`Visit ${route.name} (${route.path})`, async ({ page }) => {
        if (!['/login', '/signup', '/forgot_password'].includes(route.path)) await signInFixture(page);
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => {
            if (message.type() === 'error') errors.push(message.text());
        });
        await visit(page, route.path);
        await expect(page.locator('#app')).not.toBeEmpty();
        expect(errors).toEqual([]);
    });
}
