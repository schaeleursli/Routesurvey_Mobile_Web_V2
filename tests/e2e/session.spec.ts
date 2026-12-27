import { test, expect, signInFixture, login, type Page } from './browser';

async function submit(page: Page) {
    await page.goto('/login');
    const form = page.locator('.login-form');
    await form.locator('input[type=email]').fill('test@example.com');
    await form.locator('input[type=password]').fill('local-fixture-only');
    await form.locator('button[type=submit]').click();
}

test('refreshes a rejected CSRF token once and uses the replacement for login', async ({ page }) => {
    let count = 0;
    const writes: string[] = [];
    await page.route('**/Security/csrf-token', route => route.fulfill({ json: { token: 'csrf-' + ++count } }));
    await page.route('**/Users/{CheckMfaStatus,LoginMain}', route => {
        writes.push(route.request().headers()['x-csrf-token']);
        if (writes.length === 1) return route.fulfill({ status: 403, json: { message: 'Invalid CSRF token' } });
        return route.fallback();
    });
    await login(page);
    expect(writes).toEqual(['csrf-1', 'csrf-2', 'csrf-2']);
});

test('a failed MFA status check does not submit a password login', async ({ page }) => {
    const logins: string[] = [];
    page.on('request', request => { if (request.url().endsWith('/LoginMain')) logins.push(request.method()); });
    await page.route('**/Users/CheckMfaStatus', route => route.fulfill({
        status: 403, json: { message: 'Verification unavailable' }
    }));
    await submit(page);
    await expect(page.getByText('Verification unavailable')).toBeVisible();
    expect(logins).toEqual([]);
});

test('a rejected login never starts a renewal loop', async ({ page }) => {
    let attempts = 0;
    page.on('request', request => { if (/\/(LoginMain|refresh)$/.test(request.url())) attempts++; });
    await page.route('**/Users/LoginMain', route => route.fulfill({ status: 401, json: { result: false } }));
    await submit(page);
    await expect(page.locator('.login-form').getByText(/401|invalid credentials/i)).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
    expect(attempts).toBe(1);
});

test('MFA signs in without persisting the pending password', async ({ page }) => {
    await page.route('**/Users/CheckMfaStatus', route => route.fulfill({
        json: { result: true, data: { hasMfa: true, userId: 999 } }
    }));
    await page.route('**/Mfa/Login', route => route.fulfill({
        json: { result: true, accessToken: 'local-mfa', userId: 999 }
    }));
    await submit(page);
    await expect(page.locator('#mfaCode')).toBeVisible();
    expect(await page.evaluate(() => [localStorage, sessionStorage].some(storage =>
        JSON.stringify(storage).includes('local-fixture-only')))).toBe(false);
    await page.locator('#mfaCode').fill('123456');
    await expect(page).toHaveURL(/\/dashboard$/);
});

for (const renewed of [true, false]) {
    test(renewed ? 'retries the protected profile with the renewed token' : 'an expired refresh token clears the session',
        async ({ page, baseURL }) => {
            await signInFixture(page);
            await page.context().addCookies([{ name: 'refresh_token', value: 'local-renew', url: baseURL! }]);
            let renewals = 0;
            const profiles: string[] = [];
            await page.route('**/Users/GetUserData/999', route => {
                const bearer = route.request().headers().authorization;
                profiles.push(bearer);
                if (bearer === 'Bearer renewed') return route.fallback();
                return route.fulfill({ status: 401, json: { result: false } });
            });
            await page.route('**/Token/refresh', route => {
                renewals++;
                return route.fulfill(renewed
                    ? { json: { result: true, accessToken: 'renewed', refreshToken: 'rotated' } }
                    : { status: 401, json: { result: false } });
            });
            await page.goto('/');
            await expect(page).toHaveURL(renewed ? /\/dashboard$/ : /\/login$/);
            expect(renewals).toBe(1);
            expect(profiles).toEqual(renewed ? ['Bearer local-browser-fixture', 'Bearer renewed'] : ['Bearer local-browser-fixture']);
            const cookies = await page.context().cookies();
            expect(cookies.find(c => c.name === 'refresh_token')?.value).toBe(renewed ? 'rotated' : undefined);
            expect(cookies.find(c => c.name === 'l_t')?.value).toBe(renewed ? 'renewed' : undefined);
        });
}

test('a new tab discards old stored MFA credentials and requires a new sign-in', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('mfa_login_password', 'legacy-fixture'));
    await page.goto('/mfa-verification');
    await expect(page).toHaveURL(/\/login$/);
    expect(await page.evaluate(() => sessionStorage.getItem('mfa_login_password'))).toBeNull();
});
