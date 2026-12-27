import { test, expect } from './browser';

test.use({ signedIn: true });

test.describe('Survey Workflow (Redesign)', () => {

    // Mock Data
    const mockPoints = [
        { id: '1', lat: 10, lng: 10, type: 'bridge', address: 'Bridge A', distance_m: 100 },
        { id: '2', lat: 20, lng: 20, type: 'road', address: 'Road Sec B', distance_m: 500 },
        { id: '3', lat: 30, lng: 30, type: 'overhead', address: 'Cable C', distance_m: 1200 }
    ];

    test.beforeEach(async ({ page }) => {
        // Mock Route API response - use regex for case insensitivity (routes vs Routes)
        await page.route(/.*\/api\/[Rr]outes\/.*/, async route => {
            const method = route.request().method();
            if (method === 'GET') {
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        result: true,
                        data: {
                            id: '201',
                            title: 'Test Survey',
                            pointsData: mockPoints
                        }
                    })
                });
            } else {
                await route.continue();
            }
        });

        // Navigate to survey execution
        await page.goto('/surveys/201/overview');
    });

    test('Loads 3-pane layout correctly', async ({ page }) => {
        // Assert Layout Panes
        await expect(page.locator('.pane-left')).toBeVisible();
        await expect(page.locator('.pane-center')).toBeVisible();
        // Pane right (drawer) is hidden initially
        await expect(page.locator('.pane-right')).toBeHidden();

        // Assert List Content
        await expect(page.locator('.point-list-panel h4')).toContainText('Points');
        // Should find 3 items
        await expect(page.locator('.point-item')).toHaveCount(3);
    });

    test('Navigation opens drawer and updates active state', async ({ page }) => {
        // Click first item
        await page.click('.point-item >> nth=0');

        // Drawer should open
        await expect(page.locator('.pane-right')).toBeVisible();
        await expect(page.locator('.drawer-header h3')).toContainText('Bridge');

        // Map selection logic (checking active marker might differ based on map implementation)
        // Check active class in list
        await expect(page.locator('.point-item >> nth=0')).toHaveClass(/active/);
    });

    test('Keyboard navigation works (J/K)', async ({ page }) => {
        // Select first
        await page.click('.point-item >> nth=0');

        // J -> Next
        await page.keyboard.press('j');
        await expect(page.locator('.drawer-header h3')).toContainText('Road');
        await expect(page.locator('.point-item >> nth=1')).toHaveClass(/active/);

        // K -> Prev
        await page.keyboard.press('k');
        await expect(page.locator('.drawer-header h3')).toContainText('Bridge');
    });

    test('Category and Status workflow', async ({ page }) => {
        // Select first point
        await page.click('.point-item >> nth=0');

        // Initially Draft (stepper inactive/pending)
        // Check Obstruction Toggle
        await page.getByText('Edit Details').click();
        await expect(page.locator('.toggle-group .active')).toHaveText('Obstruction');
        await page.getByText('Save Changes').click();
        await page.getByTitle('surveyed', { exact: true }).click();
        await expect(page.locator('.status-step-btn.active')).toHaveAttribute('title', 'surveyed');
    });

    test('Validation prevents Surveyed status without Category', async ({ page }) => {
        await page.locator('.point-item').nth(1).click();
        await expect(page.getByTitle('surveyed', { exact: true })).toBeDisabled();
        await page.getByText('Edit Details').click();
        await page.getByText('Observation', { exact: true }).click();
        await page.getByText('Save Changes').click();
        await expect(page.getByTitle('surveyed', { exact: true })).toBeEnabled();
    });
});
