import type { FullConfig } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export default async function globalSetup(config: FullConfig) {
    const { storageState } = config.projects[0].use;
    const target = typeof storageState === 'string' ? storageState : 'test-results/storageState.json';
    mkdirSync(dirname(target), { recursive: true });

    // A mock run starts with an empty context, even after a previous authenticated run.
    writeFileSync(target, JSON.stringify({ cookies: [], origins: [] }), { mode: 0o600 });
    if (process.env.E2E_MODE === 'real') {
        throw new Error('Use npm run verify:live:account or npm run test:e2e:permits:real for read-only production checks.');
    }
}
