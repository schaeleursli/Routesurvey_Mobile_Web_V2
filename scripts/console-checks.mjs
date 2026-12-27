import { createHash } from 'node:crypto';

export const consoleOrigin = 'https://route-survey.survys.com';
export const api = 'https://api.route-survey.survys.com';

export class CheckFailure extends Error {}

export function check(value, message) {
    if (!value) throw new CheckFailure(message);
}

// Observe the bytes actually loaded by this navigation, including cached or stale bundles.
export function trackRelease(page, manifest) {
    let moduleResponse;
    page.on('response', response => {
        if (response.url() === consoleOrigin + manifest.entry && response.request().resourceType() === 'script') {
            moduleResponse = response;
        }
    });
    return () => verifyRelease(page, manifest, moduleResponse);
}

async function verifyRelease(page, manifest, response) {
    const entry = await page.locator('script[type="module"][src]').first().getAttribute('src');
    check(manifest.consoleOrigin === consoleOrigin && manifest.permitOrigin === consoleOrigin &&
        entry === manifest.entry && /^\/assets\/index-[\w-]+\.js$/.test(entry),
        'The served console entry does not match the release bundle');
    check(response?.ok() && createHash('sha256').update(await response.body()).digest('hex') === manifest.sha256,
        'The served entry module differs from the packaged build');
}

export async function verifyHealth(page, permitOrigin) {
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
}

export async function signedInCheck(page, { email, password, otp, project, permitOrigin }) {
    check(email && password, 'Missing dedicated account credentials');
    if (permitOrigin) {
        check(/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(project || ''), 'A test project UUID is required');
    }
    check(new URL(page.url()).origin === consoleOrigin && new URL(page.url()).pathname === '/login', 'Unexpected login page');
    await page.locator('input[type=email]').fill(email);
    await page.locator('input[type=password]').fill(password);
    const profile = page.waitForResponse(response => {
        const url = new URL(response.url());
        return url.origin === api && url.pathname.startsWith('/api/Users/GetUserData/') && response.request().method() === 'GET';
    }, { timeout: 30000 }).catch(() => null);
    await page.locator('button[type=submit]').click();
    await page.waitForURL(url => url.pathname !== '/login', { timeout: 15000 });
    if (new URL(page.url()).pathname === '/mfa-verification') {
        check(/^\d{6}$/.test(otp || ''), 'MFA verification is required');
        await page.locator('input[autocomplete=one-time-code],input[maxlength="6"]').first().fill(otp);
    }
    const result = await profile;
    check(result?.ok() && result.request().headers().authorization?.startsWith('Bearer '),
        'No successful authenticated profile read');
    const data = await result.json();
    const user = data.userData ?? data.data;
    check(data.result === true && user && typeof user === 'object' && !Array.isArray(user), 'Unexpected profile response');
    const cookies = await page.context().cookies(consoleOrigin);
    const token = cookies.find(cookie => cookie.name === 'l_t')?.value;
    const userId = cookies.find(cookie => cookie.name === 'login_user_id')?.value;
    check(token && result.request().headers().authorization === 'Bearer ' + decodeURIComponent(token),
        'Profile request did not use the active session');
    check(userId && new URL(result.url()).pathname === '/api/Users/GetUserData/' + userId &&
        String(user.id ?? user.userId ?? user.uid) === userId, 'Profile did not match the signed-in user');
    if (permitOrigin) {
        // Check the read endpoint directly. A fresh context has never accepted
        // the console disclaimer, and this probe must not accept it for a user.
        check(new URL(permitOrigin).origin === permitOrigin && permitOrigin.startsWith('https://'), 'Invalid permit origin');
        const readable = await page.evaluate(async ({ origin, projectId }) => {
            const cookie = document.cookie.split('; ').find(value => value.startsWith('l_t='));
            if (!cookie) return false;
            const response = await fetch(origin + '/api/v1/projects/' + projectId + '/permit-cases', {
                headers: { Authorization: 'Bearer ' + decodeURIComponent(cookie.slice(4)) },
                credentials: 'include', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(15000)
            });
            if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return false;
            const cases = await response.json();
            return Array.isArray(cases) && cases.every(record => typeof record?.id === 'string' && record.id &&
                typeof record.project_id === 'string' && record.project_id.toLowerCase() === projectId.toLowerCase());
        }, { origin: permitOrigin, projectId: project });
        check(readable, 'Expected a permit list scoped to the requested project');
    }
}
