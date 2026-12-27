import { test, expect } from './fixtures/global-fixtures';
import type { Page } from '../browser';

async function link(page: Page) {
    await page.getByText('Link Engineering', { exact: true }).click();
    await page.getByText('Test combination').click();
    await page.getByText('Link Calculation', { exact: true }).click();
    await expect(page.locator('.engineering-badge')).toHaveText('Engineering Linked');
}

test('should show "not linked" status initially', async ({ workspace: page }) => {
    await expect(page.locator('.engineering-badge')).toHaveCount(0);
    await expect(page.getByText('Link Engineering', { exact: true })).toBeVisible();
});

test('should open link engineering modal', async ({ workspace: page }) => {
    await page.getByText('Link Engineering', { exact: true }).click();
    await expect(page.getByText('Test combination')).toBeVisible();
    await expect(page.getByText('Link Calculation', { exact: true })).toBeDisabled();
});

test('should link engineering calculation', async ({ workspace: page }) => {
    await link(page);
    await page.reload();
    await expect(page.locator('.engineering-badge')).toBeVisible();
});

test('should display field source chips after linking', async ({ workspace: page }) => {
    await link(page);
    await expect(page.locator('.source-label')).toHaveText('Eng');
});

test('should show manual override warning', async ({ workspace: page }) => {
    await link(page);
    await expect(page.locator('.override-warning')).toBeVisible();
});

test('should change source to MANUAL after override', async ({ workspace: page }) => {
    await link(page);
    await page.getByLabel('Width feet').fill('20');
    await expect(page.locator('.source-label')).toHaveText('Manual');
    await expect(page.locator('.override-warning')).toHaveCount(0);
});

test('should detect out-of-sync status', async ({ workspace: page }) => {
    await page.route('**/engineering-status', route => route.fulfill({ json: { is_linked: true, is_out_of_sync: true, engineering_job_id: 'calc-01' } }));
    await page.reload();
    await expect(page.locator('.sync-notification-toast')).toContainText('Engineering Data Updated');
});
