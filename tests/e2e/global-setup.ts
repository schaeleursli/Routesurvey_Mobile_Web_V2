import { chromium, type FullConfig } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export default async function globalSetup(config: FullConfig) {
    const { baseURL, storageState } = config.projects[0].use;
    const target = typeof storageState === 'string' ? storageState : 'test-results/storageState.json';
    mkdirSync(dirname(target), { recursive: true });

    // A mock run starts with an empty context, even after a previous authenticated run.
    writeFileSync(target, JSON.stringify({ cookies: [], origins: [] }), { mode: 0o600 });
    const email = process.env.E2E_TEST_EMAIL;
    const password = process.env.E2E_TEST_PASSWORD;
    if (process.env.E2E_MODE !== 'real') return;
    if (!email || !password) throw new Error('Set both E2E_TEST_EMAIL and E2E_TEST_PASSWORD for authenticated tests.');

    const browser = await chromium.launch();
    try {
        const page = await browser.newPage({ baseURL });
        await page.goto('/login');
        const form = page.locator('.login-form');
        await form.locator('input[type=email]').fill(email);
        await form.locator('input[type=password]').fill(password);
        await form.locator('button[type=submit]').click();
        await page.waitForURL(url => !url.pathname.startsWith('/login'));
        const cookies = await page.context().cookies();
        if (!cookies.some(cookie => cookie.name === 'l_t' && cookie.value)) {
            throw new Error('Login did not establish a RouteSurvey session.');
        }
        await page.context().storageState({ path: target });
    } finally {
        await browser.close();
    }
}
