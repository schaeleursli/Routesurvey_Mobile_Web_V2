// Read-only checks against the deployed console. No persistent browser state,
// traces, screenshots, response bodies or credentials are written to disk.
import { chromium, firefox, webkit } from 'playwright';

const consoleOrigin = 'https://route-survey.survys.com';
const api = 'https://api.route-survey.survys.com';
const permits = process.argv.includes('--permits');
const health = permits || process.argv.includes('--health');
const account = permits || process.argv.includes('--account');
const project = process.env.E2E_TEST_PROJECT_ID;
const email = process.env.E2E_TEST_EMAIL;
const password = process.env.E2E_TEST_PASSWORD;
const permitOrigin = process.env.VITE_FASTAPI_URL?.replace(/\/+$/, '') || consoleOrigin;
const loginPaths = new Set(['/api/Users/CheckMfaStatus', '/api/Users/LoginMain', '/api/Mfa/Login']);

class CheckFailure extends Error {}

function check(value, message) {
    if (!value) throw new CheckFailure(message);
}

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

async function verifyHealth(page) {
    check(new URL(permitOrigin).origin === permitOrigin && permitOrigin.startsWith('https://'),
        'Expected an HTTPS permit origin');
    const result = await page.evaluate(async origin => {
        const response = await fetch(origin + '/health', {
            redirect: 'error', cache: 'no-store', credentials: 'include', signal: AbortSignal.timeout(10000)
        });
        if (!response.ok) return 'Permit health returned HTTP ' + response.status;
        if (!response.headers.get('content-type')?.includes('application/json')) {
            return 'Permit health did not return JSON. Check API routing and the console fallback.';
        }
        const data = await response.json();
        return ['healthy', 'ok'].includes(data?.status) ? null : 'Permit service did not report healthy status';
    }, permitOrigin);
    check(!result, result);
    console.log('Browser-readable permit health verified');
}

async function signedInCheck(page) {
    check(email && password, 'Missing dedicated account credentials');
    if (permits) {
        check(/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(project || ''), 'A test project UUID is required');
    }
    check(new URL(page.url()).pathname === '/login', 'Unexpected login page');
    await page.locator('input[type=email]').fill(email);
    await page.locator('input[type=password]').fill(password);
    const profile = page.waitForResponse(response => {
        const url = new URL(response.url());
        return url.origin === api && url.pathname.startsWith('/api/Users/GetUserData/') && response.request().method() === 'GET';
    }, { timeout: 30000 }).catch(() => null);
    await page.locator('button[type=submit]').click();
    await page.waitForURL(url => url.pathname !== '/login', { timeout: 15000 });
    if (new URL(page.url()).pathname === '/mfa-verification') {
        const otp = process.env.E2E_TEST_MFA_CODE;
        check(/^\d{6}$/.test(otp || ''), 'MFA verification is required');
        await page.locator('input[autocomplete=one-time-code],input[maxlength="6"]').first().fill(otp);
    }
    const result = await profile;
    check(result?.ok() && result.request().headers().authorization?.startsWith('Bearer '),
        'No successful authenticated profile read');
    const data = await result.json();
    const user = data.userData ?? data.data;
    check(data.result === true && user && typeof user === 'object' && !Array.isArray(user), 'Unexpected profile response');
    check((await page.context().cookies(consoleOrigin)).some(cookie => cookie.name === 'l_t' && cookie.value), 'No session cookie');
    console.log('Signed-in profile verified');
    if (permits) {
        // Check the read endpoint directly. A fresh context has never accepted
        // the console disclaimer, and this probe must not accept it for a user.
        const readable = await page.evaluate(async ({ origin, projectId }) => {
            const cookie = document.cookie.split('; ').find(value => value.startsWith('l_t='));
            if (!cookie) return false;
            const response = await fetch(origin + '/api/v1/projects/' + projectId + '/permit-cases', {
                headers: { Authorization: 'Bearer ' + decodeURIComponent(cookie.slice(4)) },
                credentials: 'include', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(15000)
            });
            return response.ok && Array.isArray(await response.json());
        }, { origin: permitOrigin, projectId: project });
        check(readable, 'Expected a JSON permit list');
        console.log('Permit list verified');
    }
}

async function run(engine) {
    const browser = await engine.launch();
    try {
        const page = await browser.newPage({ serviceWorkers: 'block' });
        page.setDefaultTimeout(15000);
        await page.route('**/*', route => {
            const request = route.request();
            const url = new URL(request.url());
            if (account && ![consoleOrigin, api, ...(permits ? [permitOrigin] : [])].includes(url.origin)) return route.abort();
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
        if (health) await verifyHealth(page);
        if (account) await signedInCheck(page);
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
