import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import fleet from '../../../src/data/fm01.json' with { type: 'json' };

// The self-contained calculator can also be opened offline, without a RouteSurvey account.
const documentUrl = pathToFileURL(resolve(process.env.FM03_DIR || 'public', 'FM-03.html')).href;
const selection = (key: string, source = fleet.sourceSha256) =>
    documentUrl + '#' + new URLSearchParams({ key, source });

test('every planning selection opens on HOLD with the matching revision', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(selection(fleet.choices[0].key));
    const variant = page.locator('#variant');
    await expect(variant).toHaveValue(fleet.choices[0].key);
    const keys = await variant.locator('option').evaluateAll(options =>
        options.map(option => (option as HTMLOptionElement).value).filter(Boolean));
    expect(keys.sort()).toEqual(fleet.choices.map(item => item.key).sort());
    for (const { key } of fleet.choices) {
        await variant.selectOption(key);
        await expect(page.locator('#basis')).toContainText(key + ' · HOLD');
        // Listen for the fragment change instead of polling 114 times in sequence.
        await page.waitForURL(url => url.href === selection(key), { timeout: 5000 });
        await expect(page.locator('#saveCase')).toBeDisabled();
    }
    expect(errors).toEqual([]);
});

test('sweep reacts to edits, invalidates invalid inputs and resets', async ({ page }) => {
    await page.goto(selection('MO-NA-6'));
    await page.locator('#sweep summary').click();
    const answer = page.locator('#sweepAnswer');
    await expect(answer).toContainText('Preset test · combined band');
    await page.locator('#sweepDirection').selectOption('-1');
    await expect(answer).toContainText('Edited test');
    await page.locator('#sweep-radiusM').fill('0');
    await expect(page.locator('#sweepOutput')).toBeHidden();
    await expect(answer).not.toContainText('combined band');
    await page.locator('#sweepReset').click();
    await expect(page.locator('#sweepOutput')).toBeVisible();
    await expect(answer).toContainText('Preset test');
});

test('stale planning links fail closed', async ({ page }) => {
    await page.goto(selection('MO-NA-6', 'outdated'));
    await expect(page.locator('#error')).toContainText('Unknown or outdated FM-01 selection');
    await expect(page.locator('#case')).toBeHidden();
});
