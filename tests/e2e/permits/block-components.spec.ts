import { test, expect, selectBlock, save, evidence } from './fixtures/global-fixtures';

test('Permit Summary Block - should display and edit metadata', async ({ workspace: page }) => {
    await selectBlock(page, 'permit_summary');
    await page.getByPlaceholder('Name', { exact: true }).fill('Case editor');
    await save(page);
    await page.reload();
    await expect(page.getByPlaceholder('Name', { exact: true })).toHaveValue('Case editor');
});

test('Vehicle & Load Block - should input dimensions in imperial', async ({ workspace: page }) => {
    await page.getByLabel('Height feet').fill('17');
    await page.getByLabel('Height inches').fill('5');
    await expect(page.locator('.formatted-value').nth(1)).toHaveText(`17'-5"`);
});

test('Route Definition Block - should add waypoints', async ({ workspace: page }) => {
    await selectBlock(page, 'route_definition');
    await page.locator('.btn-add').click();
    await page.getByPlaceholder('Waypoint name').fill('Depot');
    await expect(page.locator('.waypoint-item input')).toHaveValue('Depot');
});

test('Clearance Obstructions Block - should add measurements', async ({ workspace: page }) => {
    await selectBlock(page, 'clearance_obstructions');
    await page.locator('.btn-add').click();
    await page.getByPlaceholder(/Bridge at KM/).fill('Gate A');
    await expect(page.getByPlaceholder(/Bridge at KM/)).toHaveValue('Gate A');
});

test('Bridge List Block - should add bridge with status', async ({ workspace: page }) => {
    await selectBlock(page, 'bridge_list');
    await page.locator('.btn-add').click();
    await page.getByPlaceholder(/Sacramento River/).fill('Test bridge');
    await page.locator('.block-editor select').selectOption('marginal');
    await expect(page.locator('.block-editor select')).toHaveValue('marginal');
});

test('Escort Windows Block - should define travel windows', async ({ workspace: page }) => {
    await selectBlock(page, 'escort_windows');
    await page.locator('.btn-add').click();
    await page.getByPlaceholder(/Avoid rush hour/).fill('Noon only');
    await expect(page.getByPlaceholder(/Avoid rush hour/)).toHaveValue('Noon only');
});

test('Traction & Braking Block - should display performance data', async ({ workspace: page }) => {
    await selectBlock(page, 'traction_braking');
    await expect(page.locator('.performance-panels')).toContainText('1.20');
});

test('Swept Path Block - should display segment analysis', async ({ workspace: page }) => {
    await selectBlock(page, 'swept_path');
    await expect(page.locator('.block-editor')).toContainText('Test bend');
});

test('Evidence Annex Block - should checklist attachments', async ({ workspace: page }) => {
    await evidence(page);
    await page.reload();
    await expect(page.getByLabel('KML route file provided')).toBeChecked();
});

test('State Addenda Block - should display per-state requirements', async ({ workspace: page }) => {
    await selectBlock(page, 'state_addenda');
    await expect(page.locator('.jurisdiction-panel')).toHaveCount(3);
    await expect(page.locator('.jurisdiction-panel').first()).toContainText('California');
});
