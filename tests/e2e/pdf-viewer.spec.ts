import { jsPDF } from 'jspdf';
import { test, expect } from './browser';

test.use({ signedIn: true, viewport: { width: 1800, height: 960 } });
test('loads PDF and toolbar actions work', async ({ page, baseURL }) => {
    const pdf = new jsPDF();
    pdf.text('Survey', 10, 10);
    pdf.addPage();
    pdf.text('Route', 10, 10);
    const file = new URL('/test-report.pdf', baseURL).href;
    await page.route(file, route => route.fulfill({
        contentType: 'application/pdf', body: Buffer.from(pdf.output('arraybuffer'))
    }));
    await page.goto('/pdf-viewer?' + new URLSearchParams({ url: btoa(file), title: 'Test Report' }));
    await expect(page.locator('.pdf-toolbar .doc-title')).toHaveText('Test Report');
    await expect(page.locator('.pdf-page-wrapper')).toHaveCount(2);
    await page.getByTitle('Next Page').click();
    await expect(page.locator('.page-input')).toHaveValue('2');
    const scale = page.locator('.zoom-indicator');
    const before = await scale.innerText();
    await page.getByTitle('Zoom In').click();
    await expect(scale).not.toHaveText(before);
    const fullscreen = page.getByTitle('Fullscreen', { exact: true });
    await expect(fullscreen).toBeVisible();
    if (await page.evaluate(() => document.fullscreenEnabled)) {
        await fullscreen.click({ timeout: 5000 });
        await expect(page.getByTitle('Exit Fullscreen')).toBeVisible();
    } else {
        await page.getByTitle('Fit to Width').click();
        await expect(scale).toHaveText(/^[0-9]+%$/);
    }
});
