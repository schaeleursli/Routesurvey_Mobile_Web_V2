import { it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';

it('intercepts requests with the shared test server', async () => {
    const url = 'https://routesurvey.invalid/api/routes';
    server.use(http.get(url, () => HttpResponse.json([{ id: 'route-1' }])));
    const response = await fetch(url);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([{ id: 'route-1' }]);
});
