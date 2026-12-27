import { test, expect, selectBlock, evidence } from './fixtures/global-fixtures';

test('should start with DRAFT status', async ({ draft: page }) => {
    await expect(page.getByTestId('permits-status-badge')).toHaveText('DRAFT');
});

test('should show validation warnings for missing fields', async ({ draft: page }) => {
    await expect(page.locator('.requirements-panel .value.warning')).toHaveText('1');
});

test('should update readiness score when adding data', async ({ draft: page }) => {
    await selectBlock(page, 'evidence_annex');
    await page.getByLabel('KML route file provided').check();
    await expect(page.locator('.score-value')).toHaveText('75');
});

test('should change to BLOCKED status with blocking issues', async ({ draft: page }) => {
    await selectBlock(page, 'evidence_annex');
    await page.getByLabel('KML route file provided').check();
    await expect(page.getByTestId('permits-status-badge')).toHaveText('BLOCKED');
    await expect(page.locator('.blocking-issue')).toHaveCount(1);
});

test('should change to READY status when all requirements met', async ({ draft: page }) => {
    await evidence(page);
    await expect(page.getByTestId('permits-status-badge')).toHaveText('READY');
    await expect(page.getByTestId('permits-export-btn')).toBeEnabled();
});

test('should display conflicts in UI', async ({ workspace: page }) => {
    await expect(page.locator('.conflict-item')).toContainText('TRAVEL_WINDOW');
});

test('should show rationale for blocking issues', async ({ workspace: page }) => {
    await page.locator('.required-item button').first().click();
    await expect(page.locator('.rationale-content')).toContainText('Required for review');
});

test('should update readiness score with multiple issues', async ({ draft: page }) => {
    await evidence(page);
    await page.getByLabel('KML route file provided').uncheck();
    await page.getByLabel('Clearance evidence provided').uncheck();
    await expect(page.locator('.score-value')).toHaveText('50');
    await expect(page.locator('.blocking-issue')).toHaveCount(2);
});
