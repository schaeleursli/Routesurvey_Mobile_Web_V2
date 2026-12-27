import axios from 'axios';
import { installSession } from './axios-interceptors';
import { permitApi, matchesApi } from './apiEndpoints';

const fastApiClient = axios.create({ baseURL: permitApi, timeout: 30000 });
installSession(fastApiClient, permitApi);

fastApiClient.interceptors.response.use(response => {
    if (response.status !== 204 && typeof response.data === 'string') {
        throw new Error('Expected a JSON response from the permit service. Check VITE_FASTAPI_URL.');
    }
    return response;
});

// Keep the existing fetch-style callers on the same authenticated client as
// the dashboard. Preserve HTTP error bodies for validation feedback.
export async function fastApiFetch(path, { method, headers, body, signal, cache } = {}) {
    if (!path.startsWith('/api/v1/') || !matchesApi(permitApi + path, permitApi + '/api/v1')) {
        throw new Error('Expected a permit API path');
    }
    let response;
    try {
        response = await fastApiClient.request({
            url: path, method, data: body, signal,
            headers: { ...headers, ...(cache === 'no-store' && { 'Cache-Control': 'no-store' }) }
        });
    } catch (error) {
        if (!error.response) throw error;
        response = error.response;
    }
    const { status, statusText, data } = response;
    return { ok: status >= 200 && status < 300, status, statusText, json: async () => data };
}

export async function checkFastApiHealth() {
    try {
        const { data } = await fastApiClient.get('/health');
        return { ...data, available: ['healthy', 'ok'].includes(data?.status) };
    } catch (error) {
        return { available: false, error: error.message };
    }
}

export function getFastApiBaseUrl() {
    return permitApi;
}

export default fastApiClient;
