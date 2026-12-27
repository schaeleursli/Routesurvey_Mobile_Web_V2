import { test as base, expect, type Page, signInFixture } from '../../browser';
import { servePermits } from './server';
import fixturesData from './permits.fixtures.json' with { type: 'json' };

/**
 * Global test fixtures for Permits E2E testing
 * Use per-context local records unless real mode is explicitly selected.
 */

export interface PermitsTestContext {
    mode: 'mock' | 'real';
    projectId: string;
    blockedCaseId: string;
    readyCaseId: string;
    consoleLogs: string[];
    consoleErrors: string[];
    networkFailures: string[];
}

const IS_MOCK_MODE = process.env.E2E_MODE !== 'real';

function requireId(key: string) {
    const value = process.env[key];
    if (!value) throw new Error(`Set ${key} for a real permit run`);
    return value;
}

/**
 * Extended test with global fixtures and error tracking
 */
const baseTest = base.extend<PermitsTestContext>({
    mode: async ({}, use) => {
        await use(IS_MOCK_MODE ? 'mock' : 'real');
    },

    projectId: async ({ mode }, use) => {
        if (mode === 'mock') {
            await use(fixturesData.ids.projectId);
        } else {
            // In real mode, use actual project from environment or test setup
            const realProjectId = requireId('E2E_TEST_PROJECT_ID');
            await use(realProjectId);
        }
    },

    blockedCaseId: async ({ mode }, use) => {
        if (mode === 'mock') {
            await use(fixturesData.ids.blockedCaseId);
        } else {
            await use(requireId('E2E_BLOCKED_CASE_ID'));
        }
    },

    readyCaseId: async ({ mode }, use) => {
        if (mode === 'mock') {
            await use(fixturesData.ids.readyCaseId);
        } else {
            await use(requireId('E2E_READY_CASE_ID'));
        }
    },

    consoleLogs: async ({}, use) => {
        const logs: string[] = [];
        await use(logs);
    },

    consoleErrors: async ({}, use) => {
        const errors: string[] = [];
        await use(errors);
    },

    networkFailures: async ({}, use) => {
        const failures: string[] = [];
        await use(failures);
    },

    page: async ({ page, consoleLogs, consoleErrors, networkFailures }, use, testInfo) => {


        // Record each browser error once. Warnings remain available as diagnostics.
        page.on('console', msg => {
            const line = `[${msg.type()}] ${msg.text()}`;
            if (msg.type() === 'error' || /\[Vue warn\]/.test(msg.text())) consoleErrors.push(line);
            else consoleLogs.push(line);
        });

        // Track unhandled errors
        page.on('pageerror', (error) => {
            const errorMsg = `Uncaught exception: ${error.message}\n${error.stack}`;
            consoleErrors.push(errorMsg);
            console.error(`❌ PAGE ERROR: ${errorMsg}`);
        });

        // Network failure tracking
        page.on('requestfailed', (request) => {
            const failure = `${request.method()} ${request.url()} - ${request.failure()?.errorText}`;
            networkFailures.push(failure);
            console.warn(`⚠️ REQUEST FAILED: ${failure}`);
        });

        if (IS_MOCK_MODE) await servePermits(page);

        // Use the page
        await use(page);

        if (consoleErrors.length) {
            await testInfo.attach('console-errors', {
                body: consoleErrors.join('\n'), contentType: 'text/plain'
            });
        }
        if (networkFailures.length) {
            await testInfo.attach('network-failures', {
                body: networkFailures.join('\n'), contentType: 'text/plain'
            });
        }
        if (testInfo.status === 'passed') {
            expect(consoleErrors, 'Unexpected permit browser errors').toEqual([]);
        }
    }
});

export async function loginToApp(page: Page, mode: 'mock' | 'real') {
    if (mode === 'mock') await signInFixture(page);
}

export const test = baseTest.extend<{ workspace: Page, dashboard: Page, draft: Page }>({
    dashboard: async ({ page, mode, projectId }, use) => {
        await loginToApp(page, mode);
        await page.goto(`/projects/${projectId}/permits`);
        await expect(page.getByTestId('permits-dashboard')).toBeVisible();
        await use(page);
    },
    workspace: async ({ page, mode, projectId, blockedCaseId }, use) => {
        await loginToApp(page, mode);
        await page.goto(`/projects/${projectId}/permits/us/${blockedCaseId}`);
        await expect(page.getByTestId('permits-block-editor')).toBeVisible();
        await use(page);
    },
    draft: async ({ dashboard: page }, use) => {
        await page.locator('.page-header button').click();
        await page.getByLabel('Title', { exact: true }).fill('Test permit');
        await page.getByLabel('Select Route').selectOption({ index: 1 });
        await page.getByRole('button', { name: 'Create Case', exact: true }).click();
        await expect(page.getByTestId('permits-case-title')).toHaveText('Test permit');
        await use(page);
    }
});

export async function selectBlock(page: Page, id: string) {
    const block = page.getByTestId('permits-block-item-' + id);
    await block.click();
    await expect(block).toHaveClass(/active/);
}
export async function save(page: Page) {
    await expect(page.locator('.header-actions [role=status]')).toHaveCount(0);
    await expect(page.locator('.header-actions [role=alert]')).toHaveCount(0);
}
export async function evidence(page: Page) {
    await selectBlock(page, 'evidence_annex');
    await page.getByLabel('KML route file provided').check();
    await page.getByLabel('Clearance evidence provided').check();
    await save(page);
}

export { expect };
