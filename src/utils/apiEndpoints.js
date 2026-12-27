// Only the configured application APIs may receive RouteSurvey credentials.
function endpoint(value) {
    const url = new URL(value, location.origin);
    if (url.username || url.password || url.search || url.hash ||
        (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))) {
        throw new Error('RouteSurvey API endpoints require HTTPS or local development URLs.');
    }
    return url.href.replace(/\/+$/, '');
}

export const mainApi = endpoint(import.meta.env.VITE_API_URL || (
    location.origin === 'https://route-survey.survys.com' ? 'https://api.route-survey.survys.com/api' : '/api'
));
export const permitApi = endpoint(import.meta.env.VITE_FASTAPI_URL || '/');

export function matchesApi(request, base) {
    const url = new URL(request, location.origin);
    const path = url.origin + url.pathname;
    return path === base || path.startsWith(base + '/');
}
