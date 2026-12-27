import { test, expect, type Page } from './browser';
import { visit } from './pages';

test.use({ signedIn: true });

async function chooseTheme(page: Page, theme: 'Light' | 'Dark') {
    const option = page.getByTitle(theme + ' Mode', { exact: true });
    if (!await option.isVisible()) await page.locator('.user-menu-btn').click();
    await option.click();
    await expect(page.locator('html')).toHaveAttribute('data-bs-theme', theme.toLowerCase());
}

test('Theme toggle button exists and works', async ({ page }) => {
    await visit(page, '/dashboard');
    await chooseTheme(page, 'Dark');
    await chooseTheme(page, 'Light');
});

test('Theme persists in localStorage', async ({ page }) => {
    await visit(page, '/dashboard');
    await chooseTheme(page, 'Dark');
    await page.reload();
    await expect(page.locator('.layout-wrapper')).toHaveAttribute('data-bs-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
});

test('Theme persists across navigation', async ({ page }) => {
    await visit(page, '/dashboard');
    await chooseTheme(page, 'Dark');
    await visit(page, '/routes');
    await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
});

for (const path of ['/dashboard', '/routes', '/planning', '/reporting']) {
    for (const theme of ['light', 'dark']) {
        test(`${path} renders correctly in ${theme} mode`, async ({ page }) => {
            await page.addInitScript(value => localStorage.setItem('theme', value), theme);
            await visit(page, path);
            await expect(page.locator('html')).toHaveAttribute('data-bs-theme', theme);
            await page.screenshot({ path: test.info().outputPath(`${path.slice(1)}-${theme}.png`), animations: 'disabled' });
        });
    }
}

test('CSS custom properties are defined', async ({ page }) => {
    await visit(page, '/dashboard');
    const colors = () => page.evaluate(() => {
        const style = getComputedStyle(document.documentElement);
        return ['--bg-base', '--bg-surface', '--text-primary', '--text-secondary', '--accent', '--border']
            .map(token => style.getPropertyValue(token).trim());
    });
    const light = await colors();
    await chooseTheme(page, 'Dark');
    const dark = await colors();
    for (const value of [...light, ...dark]) expect(value).toBeTruthy();
    for (const i of [0, 1, 2]) expect(dark[i]).not.toBe(light[i]);
});

test('Body background updates with theme', async ({ page }) => {
    await visit(page, '/dashboard');
    const brightness = () => page.evaluate(() => {
        const values = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
        if (!values) throw new Error('Expected RGB background');
        return values.slice(0, 3).reduce((sum, component) => sum + Number(component), 0);
    });
    const light = await brightness();
    await chooseTheme(page, 'Dark');
    await expect.poll(brightness).toBeLessThan(light);
});

test('Buttons render in both themes', async ({ page }) => {
    await visit(page, '/dashboard');
    const button = page.locator('.collapse-btn');
    await expect(button).toBeVisible();
    await chooseTheme(page, 'Dark');
    await expect(button).toBeVisible();
});

test('Forms render in both themes', async ({ page }) => {
    await visit(page, '/user/settings');
    const field = page.locator('.user-settings select').first();
    await expect(field).toBeVisible();
    const background = () => field.evaluate(el => getComputedStyle(el).backgroundColor);
    const light = await background();
    await chooseTheme(page, 'Dark');
    await expect.poll(background).not.toBe(light);
});

test('No console errors during theme switch', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', error => errors.push(error.message));
    await visit(page, '/dashboard');
    await chooseTheme(page, 'Dark');
    await chooseTheme(page, 'Light');
    expect(errors).toEqual([]);
});
