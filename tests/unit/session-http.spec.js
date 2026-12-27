import { afterEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import Cookies from 'js-cookie';
import csrf from '@/utils/csrf-manager';
import auth from '@/controllers/auth/auth_controller';
import { mainApi } from '@/utils/apiEndpoints';
import { installSession } from '@/utils/axios-interceptors';
import fastApiClient, { checkFastApiHealth, fastApiFetch } from '@/utils/fastApiClient';

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    auth.purgeAuth();
});

describe('Session boundaries', () => {
    it('sends credentials only to the configured API and shares in-flight CSRF requests', async () => {
        Cookies.set('l_t', 'fixture');
        Cookies.set('login_user_id', '999');
        const fetchToken = vi.fn(async () => ({ ok: true, json: async () => ({ token: 'csrf' }) }));
        vi.stubGlobal('fetch', fetchToken);
        const client = axios.create({ baseURL: mainApi, adapter: async config => ({ status: 200, config }) });
        installSession(client, mainApi);
        for (const path of ['https://external.invalid/test', mainApi + '-other', mainApi + '/../other']) {
            const { config } = await client.post(path);
            expect(config.headers.Authorization).toBeUndefined();
            expect(config.headers['X-CSRF-Token']).toBeUndefined();
            expect(config.withCredentials).toBeFalsy();
        }
        expect(fetchToken).not.toHaveBeenCalled();
        const results = await Promise.all([client.post('one'), client.patch('two')]);
        expect(fetchToken).toHaveBeenCalledTimes(1);
        for (const { config } of results) {
            expect(config.headers.Authorization).toBe('Bearer fixture');
            expect(config.headers['X-CSRF-Token']).toBe('csrf');
        }
    });

    it('rejects a pending CSRF response after logout and allows a new request', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ token: 'new' }) })));
        const pending = csrf.init();
        auth.purgeAuth();
        await expect(pending).rejects.toThrow('Session changed');
        expect(csrf.isAvailable()).toBe(false);
        await expect(csrf.init()).resolves.toBe('new');
    });

    it('ignores an in-flight renewal after logout', async () => {
        Cookies.set('refresh_token', 'old');
        vi.spyOn(axios, 'post').mockResolvedValue({ data: { result: true, accessToken: 'delayed' } });
        const pending = auth.refreshToken();
        auth.purgeAuth();
        await expect(pending).rejects.toThrow('Session changed');
        expect(Cookies.get('l_t')).toBeUndefined();
        expect(Cookies.get('refresh_token')).toBeUndefined();
    });

    it('removes local credentials even if revocation fails', async () => {
        Cookies.set('l_t', 'old');
        Cookies.set('refresh_token', 'refresh');
        vi.spyOn(axios, 'post').mockRejectedValue(new Error('offline'));
        await auth.logout();
        expect(Cookies.get('l_t')).toBeUndefined();
        expect(Cookies.get('refresh_token')).toBeUndefined();
    });
});

describe('Permit API contract', () => {
    it('distinguishes the console HTML fallback and unhealthy JSON from service health', async () => {
        vi.spyOn(fastApiClient, 'get')
            .mockResolvedValueOnce({ data: '<html>console</html>' })
            .mockResolvedValueOnce({ data: { status: 'down', available: true } })
            .mockResolvedValueOnce({ data: { status: 'healthy' } });
        expect((await checkFastApiHealth()).available).toBe(false);
        expect((await checkFastApiHealth()).available).toBe(false);
        expect((await checkFastApiHealth()).available).toBe(true);
    });

    it('refuses non-API paths and preserves validation errors', async () => {
        await expect(fastApiFetch('/api/v1/../../other')).rejects.toThrow('Expected a permit API path');
        vi.spyOn(fastApiClient, 'request').mockRejectedValue({ response: { status: 422, data: { detail: 'Invalid field' } } });
        const response = await fastApiFetch('/api/v1/permit-cases/example');
        expect(response.ok).toBe(false);
        expect(response.status).toBe(422);
        expect(await response.json()).toEqual({ detail: 'Invalid field' });
    });
});
