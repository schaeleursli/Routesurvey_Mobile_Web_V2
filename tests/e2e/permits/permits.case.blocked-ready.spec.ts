import { readFile } from 'node:fs/promises';
import JSZip from 'jszip';
import { test, expect, selectBlock, evidence } from './fixtures/global-fixtures';

test('should verify blocked case has Export disabled', async ({ workspace: page }) => {
    await expect(page.getByTestId('permits-export-btn')).toBeDisabled();
});

test('should show blocking issues in requirements panel', async ({ workspace: page }) => {
    await expect(page.locator('.blocking-issue')).toHaveCount(2);
});

test('should fill missing attachments and transition to READY', async ({ draft: page }) => {
    await selectBlock(page, 'evidence_annex');
    await page.getByLabel('KML route file provided').check();
    await expect(page.getByTestId('permits-status-badge')).toHaveText('BLOCKED');
    await evidence(page);
    await expect(page.getByTestId('permits-status-badge')).toHaveText('READY');
});

test('downloads the saved review ZIP with only selected evidence', async ({ dashboard: page, readyCaseId }) => {
    await page.locator('.permits-list a').last().click();
    await page.getByText('Supporting files for review ZIP', { exact: false }).click();
    await page.locator('input[type=file]').setInputFiles({
        name: 'bridge.txt', mimeType: 'text/plain', buffer: Buffer.from('Survey attachment')
    });
    const download = page.waitForEvent('download');
    await page.getByTestId('permits-export-btn').click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('permit-' + readyCaseId + '.zip');
    const zip = await JSZip.loadAsync(await readFile(await file.path()));
    const manifest = JSON.parse(await zip.file('manifest.json')!.async('string'));
    expect(manifest.id).toBe(readyCaseId);
    expect(manifest.evidence).toEqual([{ path: 'evidence/1-bridge.txt', bytes: 17 }]);
    expect(await zip.file('evidence/1-bridge.txt')!.async('string')).toBe('Survey attachment');
    const data = JSON.parse(await zip.file('application.json')!.async('string'));
    expect(data.transport.overall.width_m).toBeGreaterThan(0);
    expect(JSON.parse(await zip.file('validation.json')!.async('string')).validation.blockingIssues).toEqual([]);
});

test('checks the latest server status before starting a download', async ({ dashboard: page, readyCaseId }) => {
    await page.locator('.permits-list a').last().click();
    const button = page.getByTestId('permits-export-btn');
    await expect(button).toBeEnabled();
    await page.route('**/permit-cases/' + readyCaseId, route => route.fulfill({ json: { status: 'blocked' } }));
    const files: string[] = [];
    page.on('download', download => files.push(download.suggestedFilename()));
    await button.click();
    await expect(page.getByRole('alert')).toContainText('no longer ready');
    expect(files).toEqual([]);
});

test('should show conflicts in blocked case', async ({ workspace: page }) => {
    await evidence(page);
    await expect(page.locator('.conflict-item.severity-block')).toBeVisible();
    await expect(page.getByTestId('permits-export-btn')).toBeDisabled();
});
