import { test, expect, type Page } from '@playwright/test';
import fleet from '../../src/data/fm01.json' with { type: 'json' };

test.use({ storageState: { cookies: [], origins: [] }, serviceWorkers: 'block' });

test.beforeEach(async ({ page, baseURL }) => {
    const url = new URL(baseURL!).origin;
    await page.context().addCookies([
        { name: 'l_t', value: 'planning-fixture', url },
        { name: 'login_user_id', value: '123', url }
    ]);
    await page.addInitScript(() => {
        localStorage.setItem('disclaimerAcceptedVersion', '2026-01-30-v1');
    });
    await page.route('**/Users/GetUserData/123', route => route.fulfill({
        json: { result: true, userData: { id: 123, role: 'Admin', firstName: 'Test' } }
    }));
    await page.route('**/Users/IsUserTrailExpired/*', route => route.fulfill({
        json: { result: true, data: false, remainingDays: 30 }
    }));
    await page.route('**/SubscriptionPlans/GetActiveSubscription', route => route.fulfill({
        json: { result: true, data: { planData: JSON.stringify({ name: 'Pro', features: ['planning'] }) } }
    }));
    await page.route('**/PlannedRoutes/AddPlannedRoute', route => route.fulfill({
        json: { result: true, message: 'Plan Saved', data: { id: 123 } }
    }));
    await page.route('**/Notifications/SendSingleNotification', route => route.fulfill({ json: { result: true } }));
    await page.route('**/Notifications/GetNotificationsForUser/*', route => route.fulfill({ json: { result: true, data: [] } }));
    await page.route('**/PlannedRoutes/GetUserPlannedRoutes/*', route => route.fulfill({ json: { result: true, data: [] } }));
    await page.goto('/planning');
    await page.getByPlaceholder('e.g. Shell').fill('Test Client');
    await nextStep(page);
    await page.getByPlaceholder('e.g. Siemens Transformer T-101').fill('Test Cargo X');
    const fields = page.locator('.cargo-designer input[type=number]');
    for (const [index, value] of ['45000', '8', '3.5', '3.8'].entries()) {
        await fields.nth(index).fill(value);
    }
    await nextStep(page);
});

async function nextStep(page: Page) {
    await page.getByRole('button', { name: 'Next Step' }).click();
}

async function review(page: Page) {
    await nextStep(page);
    await expect(page.locator('.map-wrapper')).toBeVisible();
    await nextStep(page);
    await expect(page.getByText('Engineering Summary')).toBeVisible();
    await expect(page.getByText('Gross Weight', { exact: true })).toBeVisible();
}

test('manual dimensions persist and confirmation submits the reviewed cargo', async ({ page }) => {
    await page.getByPlaceholder('e.g. Goldhofer THP/SL').fill('Test Trailer A');
    for (const [label, value] of [['Tare (kg)', '15000'], ['Deck Length (m)', '12.5'],
        ['Deck Height (m)', '1.2'], ['Width (m)', '2.5']]) {
        await page.getByText(label, { exact: true }).locator('..').locator('input').fill(value);
    }
    for (const reload of [false, true]) {
        if (reload) {
            await page.reload();
            await expect(page.getByPlaceholder('e.g. Shell')).toHaveValue('Test Client');
            await nextStep(page);
            await nextStep(page);
        }
        await review(page);
        const summary = page.locator('.review-dashboard');
        for (const text of ['Test Cargo X', 'Test Trailer A', '5.00 m', '3.50 m', '60.0 t']) {
            await expect(summary).toContainText(text);
        }
    }
    const submitted = page.waitForRequest('**/PlannedRoutes/AddPlannedRoute');
    await page.getByRole('button', { name: 'Confirm Plan' }).click();
    expect(JSON.parse((await submitted).postDataJSON().Data)).toMatchObject({
        ClientName: 'Test Client', CargoType: 'Test Cargo X', CargoWeight: 45000
    });
    await expect(page.getByRole('status').filter({ hasText: 'Transport Plan confirmed' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Confirm Plan' })).toBeDisabled();
    await expect(page).toHaveURL(/\/planned-routes$/);
});

test('opens FM-03 without changing the draft and preserves HOLD after applying a reference', async ({ page }) => {
    const trailer = page.getByPlaceholder('e.g. Goldhofer THP/SL');
    await trailer.fill('Original trailer');
    const key = 'MO-NA-6';
    await page.getByLabel(/Faymonville · FM-01/).selectOption(key);
    const link = page.getByTestId('fm03');
    const href = new URL(await link.evaluate((a: HTMLAnchorElement) => a.href));
    expect(Object.fromEntries(new URLSearchParams(href.hash.slice(1)))).toEqual({ key, source: fleet.sourceSha256 });
    const opened = page.waitForEvent('popup');
    await link.click();
    const calculator = await opened;
    await expect(calculator.locator('#basis')).toContainText(key + ' · HOLD');
    await calculator.close();
    await expect(trailer).toHaveValue('Original trailer');
    await page.getByRole('button', { name: 'Replace trailer and clear previous evidence' }).click();
    await expect(page.getByText('Applied · MO-NA-6 · Engineering HOLD')).toBeVisible();
    await review(page);
    await expect(page.locator('.engineering-validator')).toContainText('FM-01 HOLD');
    await expect(page.locator('.metric-box .value').first()).toHaveText('Unknown');
    const submissions: string[] = [];
    page.on('request', request => {
        if (request.url().endsWith('/PlannedRoutes/AddPlannedRoute')) submissions.push(request.url());
    });
    await page.getByRole('button', { name: 'Confirm Plan' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Failed to save plan' })).toContainText('OEM reference only');
    expect(submissions).toEqual([]);
});
