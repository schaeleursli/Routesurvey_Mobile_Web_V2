import { MOCK_TEMPLATES } from '../../src/mocks/mock_templates.js';
import { test, expect } from './browser';

test.use({ signedIn: true });

test.describe('Template Builder Feature', () => {

    test('Admin can view templates list', async ({ page }) => {
        await page.goto('/admin/templates');

        await expect(page.getByRole('heading', { name: 'Report Templates' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'New Template' })).toBeVisible();

        await expect(page.locator('.template-card')).toHaveCount(MOCK_TEMPLATES.length);
    });

    test('Admin can create a new template and publish it', async ({ page }) => {
        await page.goto('/admin/templates');

        await page.getByRole('button', { name: 'New Template' }).click();

        await expect(page).toHaveURL(/\/admin\/templates\/tpl_/);
        await expect(page.locator('.template-top-bar .fw-bold').filter({ hasText: 'New Template' })).toBeVisible();

        await expect(page.locator('.flow-config')).toBeVisible();

        await page.getByRole('button', { name: 'Appearance' }).click();
        await expect(page.locator('.branding-config')).toBeVisible();

        const preset = page.locator('.preset-card').nth(1);
        await preset.click();
        await expect(preset).toHaveClass(/border-primary/);

        await page.getByRole('button', { name: 'Save Draft' }).click();
        await expect(page.getByRole('button', { name: 'Save Draft' })).toBeDisabled();
        await page.reload();
        await page.getByRole('button', { name: 'Appearance' }).click();
        await expect(preset).toHaveClass(/border-primary/);

        await page.getByRole('button', { name: 'Publish Template' }).click();
        await page.getByText(/Publish New Version/).click();
        await page.getByText('Confirm Publish', { exact: true }).click();

        await expect(page.locator('.badge.bg-success')).toContainText('published');
    });

    test('Validation blocks publishing if invalid', async ({ page }) => {
        await page.goto('/admin/templates/new');
        await expect(page.locator('.template-top-bar')).toContainText('Issue(s) found');
        await expect(page.getByRole('button', { name: 'Publish Template' })).toBeDisabled();
    });

    test('Save as Template from Report Editor', async ({ page }) => {
        await page.goto('/surveys/1/report');

        await page.getByRole('button', { name: 'Save as Template' }).click();

        await expect(page).toHaveURL(/\/admin\/templates\/tpl_/);

        await expect(page.locator('.template-builder-shell')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Save Draft' })).toBeVisible();
    });
});
