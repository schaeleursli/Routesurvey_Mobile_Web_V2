import { servePermits } from './permits/fixtures/server';
import { verifyPage, settleStyles } from './pages';
import { test, expect, type Page, signInFixture as mockAuth } from './browser';
import AxeBuilder from '@axe-core/playwright';

/**
 * Accessibility Audit Test Suite
 * 
 * Tests all routes for WCAG 2.1 AA/AAA compliance using axe-core:
 * - Color contrast
 * - Keyboard navigation
 * - ARIA attributes
 * - Screen reader compatibility
 * - Focus management
 */

const ROUTES_TO_TEST = [
    { path: '/', name: 'Home/Login', requiresAuth: false },
    { path: '/dashboard', name: 'Dashboard', requiresAuth: true },
    { path: '/routes', name: 'Routes', requiresAuth: true },
    { path: '/planning', name: 'Planning', requiresAuth: true },
    { path: '/reporting', name: 'Reporting', requiresAuth: true },
    { path: '/user/settings', name: 'User Settings', requiresAuth: true },
];

test.describe('WCAG 2.1 AA Compliance Tests', () => {
    for (const route of ROUTES_TO_TEST) {
        test(`${route.name} - Light Mode`, async ({ page }) => {
            if (route.requiresAuth) {
                await mockAuth(page);
            }

            await page.addInitScript(() => localStorage.setItem('theme', 'light'));
            await page.goto(route.path, { waitUntil: 'networkidle' });
            await verifyPage(page, route.path === '/' ? '/login' : route.path);
            await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'light');

            // Run axe accessibility scan
            await settleStyles(page);
            const accessibilityScanResults = await new AxeBuilder({ page })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
                .analyze();

            // Log violations if any
            if (accessibilityScanResults.violations.length > 0) {
                console.log(`\n❌ Accessibility violations on ${route.name} (Light Mode):`);
                accessibilityScanResults.violations.forEach(violation => {
                    console.log(`\n  ${violation.id}: ${violation.description}`);
                    console.log(`  Impact: ${violation.impact}`);
                    console.log(`  Affected elements: ${violation.nodes.length}`);
                    violation.nodes.slice(0, 3).forEach(node => {
                        console.log(`    - ${node.html}`);
                    });
                });
            }

            expect(accessibilityScanResults.violations).toEqual([]);
        });

        test(`${route.name} - Dark Mode`, async ({ page }) => {
            if (route.requiresAuth) {
                await mockAuth(page);
            }

            await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
            await page.goto(route.path, { waitUntil: 'networkidle' });
            await verifyPage(page, route.path === '/' ? '/login' : route.path);
            await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');

            await settleStyles(page);
            const accessibilityScanResults = await new AxeBuilder({ page })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
                .analyze();

            // Log violations
            if (accessibilityScanResults.violations.length > 0) {
                console.log(`\n❌ Accessibility violations on ${route.name} (Dark Mode):`);
                accessibilityScanResults.violations.forEach(violation => {
                    console.log(`\n  ${violation.id}: ${violation.description}`);
                    console.log(`  Impact: ${violation.impact}`);
                    console.log(`  Affected elements: ${violation.nodes.length}`);
                });
            }

            expect(accessibilityScanResults.violations).toEqual([]);
        });
    }
});

test.describe('WCAG 2.1 AAA Compliance Tests', () => {
    test('Dashboard - AAA Level', async ({ page }) => {
        await mockAuth(page);
        await page.goto('/dashboard', { waitUntil: 'networkidle' });

        await settleStyles(page);
        const accessibilityScanResults = await new AxeBuilder({ page })
            .withTags(['wcag2aaa', 'wcag21aaa'])
            .analyze();

        // AAA is optional but recommended
        if (accessibilityScanResults.violations.length > 0) {
            console.log('\n⚠️  AAA violations (recommended to fix):');
            accessibilityScanResults.violations.forEach(violation => {
                console.log(`  • ${violation.id}: ${violation.description}`);
            });
        }

        // Don't fail on AAA, just warn
        console.log(`AAA compliance status: ${accessibilityScanResults.violations.length === 0 ? '✅ PASSED' : '⚠️  Has recommendations'}`);
    });
});

test.describe('Color Contrast Tests', () => {
    test('Text contrast - Light mode', async ({ page }) => {
        await mockAuth(page);
        await page.addInitScript(() => localStorage.setItem('theme', 'light'));
        await page.goto('/dashboard', { waitUntil: 'networkidle' });
        await expect(page.locator('.dashboard')).toBeVisible();

        await settleStyles(page);
        const accessibilityScanResults = await new AxeBuilder({ page })
            .withTags(['cat.color'])
            .analyze();

        if (accessibilityScanResults.violations.length > 0) {
            console.log('\n❌ Contrast violations in light mode:');
            accessibilityScanResults.violations.forEach(violation => {
                console.log(`  ${violation.id}: ${violation.help}`);
                violation.nodes.forEach(node => {
                    console.log(`    Color: ${node.any[0]?.data?.fgColor} on ${node.any[0]?.data?.bgColor}`);
                    console.log(`    Ratio: ${node.any[0]?.data?.contrastRatio}`);
                });
            });
        }

        expect(accessibilityScanResults.violations).toEqual([]);
    });

    test('Text contrast - Dark mode', async ({ page }) => {
        await mockAuth(page);
        await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
        await page.goto('/dashboard', { waitUntil: 'networkidle' });
        await expect(page.locator('.dashboard')).toBeVisible();

        await settleStyles(page);
        const accessibilityScanResults = await new AxeBuilder({ page })
            .withTags(['cat.color'])
            .analyze();

        if (accessibilityScanResults.violations.length > 0) {
            console.log('\n❌ Contrast violations in dark mode:');
            accessibilityScanResults.violations.forEach(violation => {
                console.log(`  ${violation.id}: ${violation.help}`);
            });
        }

        expect(accessibilityScanResults.violations).toEqual([]);
    });
});

async function openPermitDialog(page: Page) {
    await mockAuth(page);
    await servePermits(page);
    await page.goto('/projects/proj_01234567890/permits');
    await page.locator('.page-header button').click();
    await expect(page.getByRole('dialog')).toBeVisible();
}

test.describe('Keyboard Navigation Tests', () => {
    test('Tab navigation - Dashboard', async ({ page }) => {
        await mockAuth(page);
        await page.goto('/dashboard');
        await expect(page.locator('.dashboard')).toBeVisible();

        // Get all focusable elements
        const focusableElements = await page.locator(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ).all();

        console.log(`Found ${focusableElements.length} focusable elements`);

        // Verify we can tab through elements
        for (let i = 0; i < Math.min(5, focusableElements.length); i++) {
            await page.keyboard.press('Tab');

            // Check that focus indicator is visible
            const focusedElement = await page.evaluate(() => {
                const el = document.activeElement;
                const styles = el ? window.getComputedStyle(el) : null;
                return {
                    tagName: el?.tagName,
                    outline: styles?.outline || '',
                    outlineWidth: styles?.outlineWidth || '0px',
                    boxShadow: styles?.boxShadow || 'none'
                };
            });

            // Verify focus is visible (has outline or box-shadow)
            expect(
                focusedElement.outlineWidth !== '0px' ||
                focusedElement.boxShadow !== 'none'
            ).toBeTruthy();
        }
    });

    test('Escape key closes modals', async ({ page }) => {
        await openPermitDialog(page);
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toBeHidden();
        await expect(page.locator('.page-header button')).toBeFocused();
    });
});

test.describe('Screen Reader Tests', () => {
    test('ARIA labels present', async ({ page }) => {
        await mockAuth(page);
        await page.goto('/dashboard');
        await expect(page.locator('.dashboard')).toBeVisible();

        await settleStyles(page);
        const accessibilityScanResults = await new AxeBuilder({ page })
            .withTags(['cat.aria'])
            .analyze();

        if (accessibilityScanResults.violations.length > 0) {
            console.log('\n❌ ARIA violations:');
            accessibilityScanResults.violations.forEach(violation => {
                console.log(`  ${violation.id}: ${violation.description}`);
            });
        }

        expect(accessibilityScanResults.violations).toEqual([]);
    });

    test('Landmark regions', async ({ page }) => {
        await mockAuth(page);
        await page.goto('/dashboard');
        await expect(page.locator('.dashboard')).toBeVisible();

        // Check for main landmark
        const main = page.locator('main, [role="main"]');
        await expect(main).toHaveCount(1);

        // Check for navigation landmark
        const nav = page.locator('nav, [role="navigation"]');
        expect(await nav.count()).toBeGreaterThan(0);
    });

    test('Heading hierarchy', async ({ page }) => {
        await mockAuth(page);
        await page.goto('/dashboard');
        await expect(page.locator('.dashboard')).toBeVisible();

        // Check that there's exactly one h1
        const h1Count = await page.locator('h1').count();
        expect(h1Count).toBe(1);

        // Verify heading hierarchy (no skipped levels)
        const headings = await page.evaluate(() => {
            const headingElements = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
            return headingElements.map(h => parseInt(h.tagName[1]));
        });

        for (let i = 1; i < headings.length; i++) {
            const diff = headings[i] - headings[i - 1];
            // Heading level should not increase by more than 1
            expect(diff).toBeLessThanOrEqual(1);
        }
    });
});

test.describe('Focus Management Tests', () => {
    test('Focus trap in modals', async ({ page }) => {
        await openPermitDialog(page);
        await expect(page.locator('#case-title')).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(page.locator('#case-route')).toBeFocused();
        await page.locator('.page-header button').evaluate(button => button.focus());
        await expect(page.locator('#case-route')).toBeFocused();
    });

    test('Skip links present', async ({ page }) => {
        await mockAuth(page);
        await page.goto('/dashboard');
        const skip = page.locator('a[href="#main-content"]');
        await skip.focus();
        await expect(skip).toBeInViewport();
        await page.keyboard.press('Enter');
        await expect(page.locator('#main-content')).toBeFocused();
    });
});
