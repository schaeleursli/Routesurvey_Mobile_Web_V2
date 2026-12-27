import { test, expect, selectBlock } from './fixtures/global-fixtures';

test('should display all blocks in left panel', async ({ workspace: page }) => {
    await expect(page.locator('.block-list-item')).toHaveCount(10);
});

test('should select block and update editor', async ({ workspace: page }) => {
    await selectBlock(page, 'permit_summary');
    await expect(page.locator('.permit-summary-block')).toBeVisible();
});

test('should navigate through multiple blocks sequentially', async ({ workspace: page }) => {
    for (const id of ['bridge_list', 'route_definition', 'evidence_annex']) {
        await selectBlock(page, id);
        await expect(page.locator('.' + id.replaceAll('_', '-') + '-block')).toBeVisible();
    }
});

test('should show locked icon for required blocks', async ({ workspace: page }) => {
    await expect(page.locator('.lock-icon')).toHaveCount(3);
    await expect(page.locator('.block-list-item.required[draggable=true]')).toHaveCount(0);
});

test('should show WIP badge for unimplemented blocks', async ({ workspace: page }) => {
    // All ten template blocks now have registered editors.
    await expect(page.locator('.not-impl-badge')).toHaveCount(0);
    for (const block of await page.locator('.block-list-item').all()) {
        await block.click();
        await expect(page.locator('.block-editor > *')).toBeVisible();
    }
});

test('should persist selected block on page reload', async ({ workspace: page }) => {
    await selectBlock(page, 'permit_summary');
    await page.reload();
    await expect(page.locator('.permit-summary-block')).toBeVisible();
});

test('should support drag-and-drop reordering for non-locked blocks', async ({ workspace: page }) => {
    const blocks = page.locator('.block-list-item');
    const from = page.getByTestId('permits-block-item-route_definition');
    await from.dragTo(page.getByTestId('permits-block-item-bridge_list'));
    await expect(blocks.nth(4)).toHaveAttribute('data-testid', 'permits-block-item-route_definition');
});
