import { test as base, expect, type Page, signInFixture } from '../../browser';
import { servePermits } from './server';
import fixturesData from './permits.fixtures.json' with { type: 'json' };

/**
 * Global test fixtures for Permits E2E testing
 * These tests edit per-context local records. Live checks use a separate read-only script.
 */

export interface PermitsTestContext {
    mode: 'mock';
    projectId: string;
    blockedCaseId: string;
    readyCaseId: string;
    consoleLogs: string[];
    consoleErrors: string[];
    networkFailures: string[];
}

/**
 * Extended test with global fixtures and error tracking
 */
const baseTest = base.extend<PermitsTestContext>({
    mode: 'mock',
    projectId: fixturesData.ids.projectId,
    blockedCaseId: fixturesData.ids.blockedCaseId,
    readyCaseId: fixturesData.ids.readyCaseId,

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

        await servePermits(page);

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

export async function loginToApp(page: Page, mode: 'mock') {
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
