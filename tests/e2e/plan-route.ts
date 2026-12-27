import { expect, type Page } from './browser';

export async function planRoute(page: Page, name: string) {
    let saved: { id: number, data: string }[] = [];
    await page.route('**/PlannedRoutes/AddPlannedRoute', route => {
        saved = [{ id: 901, data: route.request().postDataJSON().Data }];
        return route.fulfill({ json: { result: true, data: saved[0] } });
    });
    await page.route('**/PlannedRoutes/GetUserPlannedRoutes**', route => route.fulfill({ json: { result: true, data: saved } }));
    await page.goto('/planned-routes/add');
    await page.locator('#surveyName').fill(name);
    const map = page.locator('.leaflet-container').first();
    await map.dblclick({ position: { x: 180, y: 150 } });
    await expect(page.locator('.start-icon').first()).toBeVisible();
    await map.dblclick({ position: { x: 260, y: 230 } });
    await expect(page.locator('.end-icon').first()).toBeVisible();
    await expect(page.getByText('Save Route', { exact: true }).first()).toBeEnabled();
}
