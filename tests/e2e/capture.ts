import percySnapshot from '@percy/playwright';
import { test, type Page } from './browser';

export async function capture(page: Page, name: string, options?: { widths: number[], minHeight: number }) {
    if (process.env.PERCY_SERVER_ADDRESS) {
        await percySnapshot(page, name, options);
    } else {
        await test.info().attach(name, {
            body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png'
        });
    }
}
