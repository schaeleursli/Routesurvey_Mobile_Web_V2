import { test, expect, selectBlock, save } from './fixtures/global-fixtures';

test('should create new permit case and land in workspace', async ({ draft: page }) => {
    await expect(page.getByTestId('permits-block-editor')).toBeVisible();
});

test('should show draft status for newly created case', async ({ draft: page }) => {
    await expect(page.getByTestId('permits-status-badge')).toHaveText('DRAFT');
    await expect(page.getByTestId('permits-export-btn')).toBeDisabled();
});

test('should allow title editing in workspace', async ({ workspace: page }) => {
    await selectBlock(page, 'permit_summary');
    await page.getByPlaceholder('Enter permit title').fill('Revised case');
    await save(page);
    await page.reload();
    await expect(page.getByTestId('permits-case-title')).toHaveText('Revised case');
});
