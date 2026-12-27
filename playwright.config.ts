import { defineConfig, devices } from '@playwright/test';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
    testDir: process.env.RS_TEST_PERMIT_PORT ? './tests/integration' : './tests/e2e',
    /* Run tests in files in parallel */
    fullyParallel: true,
    /* Fail the build on CI if you accidentally left test.only in the source code. */
    forbidOnly: !!process.env.CI,
    /* Retry on CI only */
    retries: process.env.CI ? 2 : 0,
    /* Opt out of parallel tests on CI. */
    workers: process.env.CI ? 1 : 3,
    /* Reporter to use. See https://playwright.dev/docs/test-reporters */
    reporter: [
        ['html', { open: 'never' }],
        ['junit', { outputFile: 'test-results/junit.xml' }],
        ['json', { outputFile: 'test-results/results.json' }],
        ['line']
    ],
    /* Global timeout per test (increased for slow server starts) */
    timeout: 60 * 1000,

    /* Path to global setup file */
    globalSetup: './tests/e2e/global-setup.ts',

    /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
    use: {
        serviceWorkers: 'block',
        /* Base URL to use in actions like `await page.goto('/')`. */
        baseURL: 'http://localhost:5174',

        /* Reuse authenticated state */
        storageState: 'test-results/storageState.json',

        /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
        trace: 'on-first-retry',
        video: 'retain-on-failure',
        screenshot: 'only-on-failure',
    },

    /* Configure projects for major browsers */
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },

        {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
        },

        {
            name: 'webkit',
            use: { ...devices['Desktop Safari'] },
        },
    ],

    /* Run your local dev server before starting the tests */
    webServer: {
        env: process.env.E2E_MODE === 'real' ? {} : {
            VITE_API_URL: '/api', VITE_FASTAPI_URL: '/', VITE_APP_NAME: 'RouteSurvey'
        },
        command: 'npm run build -- --mode e2e && npm run preview -- --port 5174',
        url: 'http://localhost:5174',
        reuseExistingServer: false,
        timeout: 180 * 1000,
    },
});
