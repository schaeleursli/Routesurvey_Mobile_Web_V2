import { test, expect, signInFixture } from './browser';
import { visit } from './pages';

const routesToCheck = [
    // Public
    { path: '/login', name: 'Login' },
    { path: '/signup', name: 'Signup' },
    { path: '/forgot_password', name: 'Forgot Password' },
    // Protected - Dashboard & Main
    { path: '/dashboard', name: 'Dashboard' },
    { path: '/routes', name: 'Routes List' },
    { path: '/routes/999', name: 'Route Viewer (ID: 999)' },
    { path: '/route-manager', name: 'Legacy route redirect List' },
    { path: '/planning', name: 'Planning Wizard' },
    { path: '/user/share_center', name: 'Share Center' },
    // Planned Routes
    { path: '/planned-routes', name: 'Planned Routes List' },
    { path: '/planned-routes/add', name: 'Add Planned Route' },
    { path: '/planned-routes/888', name: 'View Planned Route (ID: 888)' },
    { path: '/planned-routes/888/edit', name: 'Edit Planned Route (ID: 888)' },
    // Surveys
    { path: '/surveys/777/overview', name: 'Survey Execution (ID: 777)' },
    { path: '/surveys/777/report', name: 'Survey Report (ID: 777)' },
    // Admin
    { path: '/admin/users', name: 'Users Admin' },
    { path: '/admin/templates', name: 'Templates Admin' },
    { path: '/admin/organizations', name: 'Organizations Admin' },
    { path: '/admin/tools', name: 'Admin Tools' },
    // User
    { path: '/user/profile', name: 'User Profile' },
    { path: '/user/settings', name: 'User Settings' },
    { path: '/user/subscription', name: 'User Subscription' },
    // Reports
    { path: '/reporting', name: 'Reporting Hub' },
    { path: '/browse-templates', name: 'Browse Templates' },
    // Other
    { path: '/notifications', name: 'Notifications' },
    { path: '/pdf-viewer', name: 'PDF Viewer' },
    { path: '/engineering', name: 'Transport Engineering' }
];

for (const route of routesToCheck) {
    test(`Proto-Screen: ${route.name} (${route.path})`, async ({ page }) => {
        if (!['/login', '/signup', '/forgot_password'].includes(route.path)) await signInFixture(page);
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        await visit(page, route.path);
        await expect(page.locator('#app')).not.toBeEmpty();
        expect(errors).toEqual([]);
    });
}
