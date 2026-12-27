// Package the canonical same-origin Apache deployment. This never deploys or connects to production.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { api, consoleOrigin } from './console-checks.mjs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const revision = git('rev-parse', 'HEAD');
const dirty = git('status', '--porcelain', '--', 'src', 'public', 'scripts', 'route_survey_console.conf',
    'index.html', 'vite.config.js', 'package.json', 'package-lock.json', 'docs/console-release.md');
const sha256 = file => createHash('sha256').update(readFileSync(file)).digest('hex');

mkdirSync('releases', { recursive: true });
const stage = mkdtempSync('releases/build-');
try {
    const outDir = stage + '/public';
    Object.assign(process.env, {
        VITE_API_URL: api + '/api', VITE_API_BASE_URL: api, VITE_FASTAPI_URL: '/',
        VITE_APP_NAME: 'Route Survey Console', VITE_ENABLE_DEMO_LOGIN: 'false'
    });
    await build({ mode: 'production', envDir: false, build: { outDir } });
    const html = readFileSync(outDir + '/index.html', 'utf8');
    const entry = html.match(/<script type="module"[^>]*src="(\/assets\/index-[\w-]+\.js)"/)?.[1];
    if (!entry) throw new Error('Missing production console module');
    const manifest = {
        revision: revision + (dirty ? '-modified' : ''), consoleOrigin, permitOrigin: consoleOrigin,
        entry, sha256: sha256(outDir + entry)
    };
    const metadata = JSON.stringify(manifest, null, 2) + '\n';
    writeFileSync(stage + '/release.json', metadata);
    copyFileSync('route_survey_console.conf', stage + '/route_survey_console.conf');
    copyFileSync('docs/console-release.md', stage + '/README.md');
    const archive = 'routesurvey-' + manifest.revision + '-' + manifest.sha256.slice(0, 12) + '.tar.gz';
    execFileSync('tar', ['-czf', 'releases/' + archive, '-C', stage, 'public', 'release.json',
        'route_survey_console.conf', 'README.md'], { env: { ...process.env, COPYFILE_DISABLE: '1' } });
    writeFileSync('releases/' + archive + '.sha256', sha256('releases/' + archive) + '  ' + archive + '\n');
    writeFileSync('releases/release.json', metadata);
    console.log('Created releases/' + archive);
} finally {
    rmSync(stage, { recursive: true, force: true });
}
