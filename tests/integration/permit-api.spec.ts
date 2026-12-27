import { randomUUID } from 'node:crypto';
import { expect, test, signInFixture } from '../e2e/browser';

// Only authentication and the legacy route picker use synthetic shell data.
// Every permit operation must reach the isolated FastAPI instance.
test('create, edit and reload a permit through FastAPI and PostgreSQL', async ({ page }) => {
    if (!process.env.RS_TEST_PERMIT_PORT) throw new Error('A local test API is required');
    const project = randomUUID();
    const title = 'Integration ' + project;
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
        if (message.type() === 'error' || message.text().includes('[Vue warn]')) errors.push(message.text());
    });
    await signInFixture(page);
    await page.route('**/api/v1/**', route => route.continue());
    await page.goto('/projects/' + project + '/permits');
    await expect(page.locator('.empty-state')).toBeVisible();
    await page.locator('.page-header button').click();
    await page.getByLabel('Title', { exact: true }).fill(title);
    await page.getByLabel('Select Route').selectOption({ index: 1 });
    const created = page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/permit-cases/us'));
    await page.getByRole('button', { name: 'Create Case', exact: true }).click();
    const response = await created;
    expect(response.status(), (await response.text()).slice(0, 240)).toBe(201);
    expect(response.request().headers()).toMatchObject({
        authorization: 'Bearer local-browser-fixture', 'x-csrf-token': 'local-csrf'
    });
    const record = await response.json();
    expect(record.project_id).toBe(project);
    await expect(page.getByTestId('permits-case-title')).toHaveText(title);
    await expect(page.getByTestId('permits-export-btn')).toBeDisabled();
    await page.getByRole('button', { name: /Missing: US DOT: Name of person preparing/ }).click();
    await expect(page.getByPlaceholder('Name', { exact: true })).toBeFocused();
    const patched = page.waitForResponse(r => r.request().method() === 'PATCH' && r.url().endsWith('/' + record.id));
    await page.getByPlaceholder('Name', { exact: true }).fill('Local review');
    const update = await patched;
    expect(update.status()).toBe(200);
    expect(update.request().headers()).toMatchObject({
        authorization: 'Bearer local-browser-fixture', 'x-csrf-token': 'local-csrf'
    });
    expect((await update.json()).payload_json.compliance.preparedBy).toBe('Local review');
    await expect(page.getByText('Saving…')).toBeHidden();
    await page.reload();
    await expect(page.getByPlaceholder('Name', { exact: true })).toHaveValue('Local review');
    await expect(page.getByTestId('permits-export-btn')).toBeDisabled();
    expect(errors).toEqual([]);
});
