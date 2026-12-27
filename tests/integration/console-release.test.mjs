// Exercise the packaged application in each browser. All browser requests terminate
// in this fixture. Never read deployment credentials or use the live APIs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { api, consoleOrigin, trackRelease, verifyHealth, signedInCheck } from '../../scripts/console-checks.mjs';

const project = '314f4952-bcb9-4af6-96f7-a1d16fb60835';
const manifest = JSON.parse(readFileSync('releases/release.json'));
const archive = 'releases/routesurvey-' + manifest.revision + '-' + manifest.sha256.slice(0, 12) + '.tar.gz';
const fixture = { email: 'release@example.invalid', password: 'isolated-case', otp: '123456', project, permitOrigin: consoleOrigin };

test('packaged console and production verification checks', async t => {
    const root = mkdtempSync(join(tmpdir(), 'rs-release-'));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    execFileSync('tar', ['-xzf', archive, '-C', root]);
    assert.deepEqual(JSON.parse(readFileSync(join(root, 'release.json'))), manifest);
    for (const engine of [chromium, firefox, webkit]) {
        const browser = await engine.launch();
        try {
            await exercise(browser, root, t);
        } finally {
            await browser.close();
        }
    }
});

async function exercise(browser, root, t) {
    for (const scenario of ['MFA', 'wrong project', 'wrong user']) {
        await t.test(browser.browserType().name() + ' ' + scenario, async () => {
            const page = await browser.newPage({ serviceWorkers: 'block' });
            page.setDefaultTimeout(7000);
            const writes = [];
            let health = false;
            const cors = { 'Access-Control-Allow-Origin': consoleOrigin, 'Access-Control-Allow-Credentials': 'true' };
            await page.context().route('**/*', route => {
                const request = route.request();
                const { origin, pathname } = new URL(request.url());
                const json = data => route.fulfill({ headers: cors, json: data });
                if (request.method() === 'POST') writes.push([pathname, request.headers()['x-csrf-token']]);
                if (origin === api) {
                    if (pathname === '/api/Security/csrf-token') return json({ token: 'fixture-csrf' });
                    if (pathname === '/api/Users/CheckMfaStatus') {
                        return json({ result: true, data: { hasMfa: scenario === 'MFA', userId: 999 } });
                    }
                    if (pathname === '/api/Users/LoginMain' || pathname === '/api/Mfa/Login') {
                        return json({ result: true, userId: 999, accessToken: 'fixture-token' });
                    }
                    if (pathname === '/api/Users/GetUserData/999') {
                        return json({ result: true, userData: { id: scenario === 'wrong user' ? 123 : 999 } });
                    }
                }
                if (origin === consoleOrigin) {
                    if (pathname === '/login') return route.fulfill({ path: join(root, 'public/index.html') });
                    if (pathname.startsWith('/assets/')) return route.fulfill({ path: join(root, 'public', pathname) });
                    if (pathname === '/health') return health ? json({ status: 'healthy' })
                        : route.fulfill({ contentType: 'text/html', body: '<html>console</html>' });
                    if (pathname === '/api/v1/projects/' + project + '/permit-cases' &&
                        request.headers().authorization === 'Bearer fixture-token') {
                        return json([{ id: 'permit', project_id: scenario === 'wrong project' ? 'different' : project }]);
                    }
                }
                return route.abort();
            });
            const verify = trackRelease(page, manifest);
            const mismatch = trackRelease(page, { ...manifest, sha256: 'incorrect' });
            await page.goto(consoleOrigin + '/login');
            await page.locator('input[type=password]').waitFor({ state: 'visible' });
            await verify();
            await assert.rejects(mismatch, /differs from the packaged build/);
            await assert.rejects(verifyHealth(page, consoleOrigin), /did not return JSON/);
            health = true;
            await verifyHealth(page, consoleOrigin);
            const check = signedInCheck(page, fixture);
            if (scenario === 'wrong project') await assert.rejects(check, /scoped to the requested project/);
            else if (scenario === 'wrong user') await assert.rejects(check, /did not match the signed-in user/);
            else await check;
            assert.deepEqual(writes, [
                ['/api/Users/CheckMfaStatus', 'fixture-csrf'],
                [scenario === 'MFA' ? '/api/Mfa/Login' : '/api/Users/LoginMain', 'fixture-csrf']
            ]);
            await page.close();
        });
    }
}
