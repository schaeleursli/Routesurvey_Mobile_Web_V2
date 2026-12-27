import { test, expect, selectBlock, evidence } from './fixtures/global-fixtures';

test('should verify blocked case has Export disabled', async ({ workspace: page }) => {
    await expect(page.getByTestId('permits-export-btn')).toBeDisabled();
});

test('should show blocking issues in requirements panel', async ({ workspace: page }) => {
    await expect(page.locator('.blocking-issue')).toHaveCount(2);
});

test('should fill missing attachments and transition to READY', async ({ draft: page }) => {
    await selectBlock(page, 'evidence_annex');
    await page.getByLabel('KML route file provided').check();
    await expect(page.getByTestId('permits-status-badge')).toHaveText('BLOCKED');
    await evidence(page);
    await expect(page.getByTestId('permits-status-badge')).toHaveText('READY');
});

test('should click Export and show placeholder toast', async ({ dashboard: page }) => {
    await page.locator('.permits-list a').last().click();
    const dialog = page.waitForEvent('dialog').then(async alert => {
        await alert.accept();
        return alert.message();
    });
    await page.getByTestId('permits-export-btn').click();
    expect(await dialog).toContain('not implemented');
});

test('should show conflicts in blocked case', async ({ workspace: page }) => {
    await evidence(page);
    await expect(page.locator('.conflict-item.severity-block')).toBeVisible();
    await expect(page.getByTestId('permits-export-btn')).toBeDisabled();
});
