import { test, expect, save } from './fixtures/global-fixtures';

test('should normalize inches overflow to feet', async ({ workspace: page }) => {
    await page.getByLabel('Width inches').fill('14');
    await expect(page.getByLabel('Width feet')).toHaveValue('20');
    await expect(page.getByLabel('Width inches')).toHaveValue('2');
});

test('should display formatted imperial values (19\'-2" format)', async ({ workspace: page }) => {
    await expect(page.locator('.formatted-value').first()).toHaveText(`19'-2"`);
});

test('should not show metric values by default in UI', async ({ workspace: page }) => {
    await expect(page.locator('.dimension-fields').first()).toContainText('ft');
    await expect(page.locator('.vehicle-load-block')).not.toContainText(/\b(m|kg)\b/);
});

test('should handle edge cases (0 inches, >12 inches)', async ({ workspace: page }) => {
    await page.getByLabel('Width inches').fill('0');
    await expect(page.getByLabel('Width feet')).toHaveValue('19');
    await page.getByLabel('Width inches').fill('25');
    await expect(page.getByLabel('Width feet')).toHaveValue('21');
    await expect(page.getByLabel('Width inches')).toHaveValue('1');
});

test('should preserve precision when converting imperial to metric internally', async ({ workspace: page }) => {
    const patch = page.waitForRequest(request => request.method() === 'PATCH');
    await page.getByLabel('Width inches').fill('7');
    expect((await patch).postDataJSON().payload_json.transport.overall.width_m).toBeCloseTo(235 * .0254, 5);
    await save(page);
    await page.reload();
    await expect(page.getByLabel('Width inches')).toHaveValue('7');
});
