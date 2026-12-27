// Read-only checks against the deployed console. No persistent browser state,
// traces, screenshots, response bodies or credentials are written to disk.
import { chromium, firefox, webkit } from 'playwright';
import { readFileSync } from 'node:fs';
import { api, consoleOrigin, check, CheckFailure, verifyHealth, signedInCheck, trackRelease } from './console-checks.mjs';

const release = process.argv.includes('--release');
const manifest = release ? JSON.parse(readFileSync('releases/release.json', 'utf8')) : null;
const permits = process.argv.includes('--permits');
const health = release || permits || process.argv.includes('--health');
const account = permits || process.argv.includes('--account');
const configured = process.env.VITE_FASTAPI_URL?.replace(/\/+$/, '') || consoleOrigin;
const permitOrigin = release ? consoleOrigin : configured;
const loginPaths = new Set(['/api/Users/CheckMfaStatus', '/api/Users/LoginMain', '/api/Mfa/Login']);

async function preflight(page, path) {
    const response = await page.request.fetch(api + path, {
        method: 'OPTIONS', maxRedirects: 0, timeout: 10000,
        headers: { Origin: consoleOrigin, 'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'authorization,content-type,x-csrf-token' }
    });
    const headers = response.headers();
    const allowed = headers['access-control-allow-headers']?.toLowerCase().split(/,\s*/) || [];
    check(response.ok() && headers['access-control-allow-origin'] === consoleOrigin &&
        headers['access-control-allow-credentials'] === 'true' &&
        headers['access-control-allow-methods']?.includes('POST') &&
        allowed.includes('authorization') && allowed.includes('content-type') && allowed.includes('x-csrf-token'),
        'Preflight failed for ' + path);
}

async function run(engine) {
    const browser = await engine.launch();
    try {
        const page = await browser.newPage({ serviceWorkers: 'block' });
        page.setDefaultTimeout(15000);
        const verifyRelease = release && trackRelease(page, manifest);
        await page.route('**/*', route => {
            const request = route.request();
            const url = new URL(request.url());
            if (![consoleOrigin, api, ...(health ? [permitOrigin] : [])].includes(url.origin)) return route.abort();
            if (request.isNavigationRequest() && url.origin !== consoleOrigin) return route.abort();
            if (['GET', 'HEAD', 'OPTIONS'].includes(request.method())) return route.continue();
            if (account && !request.redirectedFrom() && request.method() === 'POST' && url.origin === api && loginPaths.has(url.pathname)) return route.continue();
            return route.abort();
        });
        const response = await page.goto(consoleOrigin + '/login', { waitUntil: 'domcontentloaded' });
        check(response?.ok() && new URL(page.url()).origin === consoleOrigin, 'Console unavailable');
        await page.locator('input[type=password]').waitFor({ state: 'visible' });
        // Do not rotate the app's token in a context about to submit credentials.
        if (!account) {
            check(await page.evaluate(async origin => {
                const response = await fetch(origin + '/api/Security/csrf-token', {
                    credentials: 'include', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000)
                });
                const data = await response.json();
                return response.ok && typeof data.token === 'string' && Boolean(data.token.trim());
            }, api), 'No browser-readable CSRF token');
        }
        for (const endpoint of [...loginPaths, '/api/Token/refresh', '/api/Token/logout']) await preflight(page, endpoint);
        console.log(engine.name(), account ? 'Live sign-in page and session preflights passed'
            : 'Live sign-in page, CSRF and session preflights passed');
        if (health) {
            const probes = [verifyHealth(page, permitOrigin)];
            if (release) probes.push(verifyRelease());
            const results = await Promise.allSettled(probes);
            const errors = results.filter(r => r.status === 'rejected').map(({ reason }) =>
                reason instanceof CheckFailure ? reason.message : 'Browser request failed');
            check(!errors.length, errors.join(' · '));
            console.log(engine.name(), 'Browser-readable permit health verified');
            if (release) console.log(engine.name(), 'Matches packaged entry module', manifest.revision);
        }
        if (account) {
            await signedInCheck(page, {
                email: process.env.E2E_TEST_EMAIL, password: process.env.E2E_TEST_PASSWORD,
                otp: process.env.E2E_TEST_MFA_CODE, project: process.env.E2E_TEST_PROJECT_ID,
                permitOrigin: permits ? permitOrigin : undefined
            });
            console.log(permits ? 'Profile and project permit list verified' : 'Signed-in profile verified');
        }
    } finally {
        await browser.close();
    }
}

for (const engine of account ? [chromium] : [chromium, firefox, webkit]) {
    try {
        await run(engine);
    } catch (error) {
        // Playwright exceptions can include form values, session URLs or response data.
        console.error(engine.name(), account ? 'Signed-in verification failed or incomplete' : 'Public verification failed',
            error instanceof CheckFailure ? error.message : error.name);
        process.exitCode = 1;
    }
}
