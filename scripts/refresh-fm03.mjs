import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const generator = join(resolve(process.env.TRANSPORT_ENGINEER_DIR || join(root, '../Transport Engineer')), 'scripts/fm03-app.cjs');
const staging = mkdtempSync(join(tmpdir(), 'rs-fm03-'));

function replaceOnce(html, match, replacement) {
    const parts = html.split(match);
    if (parts.length !== 2) throw new Error('FM-03 generator changed. Review selection handling before refreshing.');
    return parts.join(replacement);
}

try {
    mkdirSync(join(staging, 'src/data'), { recursive: true });
    for (const file of ['package.json', 'src/data/fm01.json']) {
        copyFileSync(join(root, file), join(staging, file));
    }
    execFileSync(process.execPath, [generator, 'planning', staging], { stdio: 'inherit' });
    const output = join(root, 'public/FM-03.html');
    let html = readFileSync(join(staging, 'public/FM-03.html'), 'utf8');
    const helper = readFileSync(join(root, 'scripts/fm03-selection.txt'), 'utf8');
    if (!html.includes(helper)) {
        const onHashChange = "window.addEventListener('hashchange',()=>{\n";
        html = replaceOnce(html, onHashChange, helper);
        html = replaceOnce(html, "if(event&&publicView)history.replaceState(null,'',c?'#'+new URLSearchParams({key:c.key,source:d.sourceSha256}):location.pathname);",
            "if(event&&publicView)queueSelectionLink(c?'#'+new URLSearchParams({key:c.key,source:d.sourceSha256}):'');");
    }
    if (!html.includes('if(event&&publicView)queueSelectionLink(')) throw new Error('Missing FM-03 link update');
    if (process.argv.includes('--check')) {
        if (readFileSync(output, 'utf8') !== html) throw new Error('Stale RouteSurvey calculator');
    } else {
        writeFileSync(output, html);
    }
    console.log('Verified RouteSurvey FM-03 selection handler');
} finally {
    rmSync(staging, { recursive: true, force: true });
}
