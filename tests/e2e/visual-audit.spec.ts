import { test, expect } from './browser';

test.describe('Visual Audit: Sidebar & Icons', () => {

    // Login via Form
    test.use({ signedIn: true });
    test.beforeEach(async ({ page }) => {
        await page.goto('/dashboard');
        // Force light mode
        await page.evaluate(() => {
            localStorage.setItem('theme', 'light');
            document.documentElement.setAttribute('data-bs-theme', 'light');
        });

        // ensure sidebar is visible
        await expect(page.locator('.sidebar')).toBeVisible({ timeout: 15000 });
    });

    test('Sidebar Expanded State', async ({ page }) => {
        const sidebar = page.locator('.sidebar');

        // Ensure it's expanded (not collapsed)
        await expect(sidebar).not.toHaveClass(/collapsed/);

        // Take screenshot of sidebar
        await sidebar.screenshot({ path: test.info().outputPath('sidebar-expanded.png') });

        // Check local nav items alignment
        const navItem = page.locator('.nav-item').first();
        await expect(navItem).toBeVisible();
        await navItem.screenshot({ path: test.info().outputPath('nav-item-expanded.png') });
    });

    test('Sidebar Collapsed State', async ({ page }) => {
        const sidebar = page.locator('.sidebar');
        const collapseBtn = page.locator('.collapse-btn');

        // Click collapse button
        await collapseBtn.click();

        // Wait for animation
        await page.waitForTimeout(500);

        // Verify collapsed class
        await expect(sidebar).toHaveClass(/collapsed/);

        // Take screenshot
        await sidebar.screenshot({ path: test.info().outputPath('sidebar-collapsed.png') });

        // Check icon centering
        const navItem = page.locator('.nav-item').first();
        await navItem.screenshot({ path: test.info().outputPath('nav-item-collapsed.png') });
    });

    test('Active vs Inactive State', async ({ page }) => {
        // Dashboard should be active
        const dashboardLink = page.locator('a.nav-item[href="/dashboard"]');
        await expect(dashboardLink).toHaveClass(/active/);
        await dashboardLink.screenshot({ path: test.info().outputPath('nav-item-active.png') });

        // Settings/Other should be inactive
        const planningLink = page.locator('a.nav-item[href="/planning"]');
        await expect(planningLink).not.toHaveClass(/active/);
        await planningLink.screenshot({ path: test.info().outputPath('nav-item-inactive.png') });
    });
});
