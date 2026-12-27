import { test } from './browser';
import { visit } from './pages';
import { capture } from './capture';

test.use({ signedIn: true });
test('Visual Regression Baseline', async ({ page }) => {
    await visit(page, '/dashboard');
    await capture(page, 'Dashboard');
});
