// Public routing is a per-tab choice. A private deployment never contacts
// public routing or geocoding services, even with an old preference present.
const preference = 'rs.publicMapLookups';
export const privateMaps = import.meta.env.VITE_PRIVATE_MAP_SERVICES === 'true';
const proxies = new Map([
    ['https://router.project-osrm.org', '/geo/osrm'],
    ['https://nominatim.openstreetmap.org', '/geo/nominatim'],
    ['https://overpass-api.de', '/geo/overpass']
]);

export function publicLookupsAllowed() {
    return !privateMaps && sessionStorage.getItem(preference) === 'yes';
}

export function setPublicLookups(allow) {
    sessionStorage.setItem(preference, allow ? 'yes' : 'no');
}

export async function mapRequest(input, options) {
    const url = new URL(input, location.href);
    const proxy = proxies.get(url.origin);
    if (!proxy) return fetch(input, options);
    if (privateMaps) return fetch(proxy + url.pathname + url.search, options);
    if (sessionStorage.getItem(preference) === null) {
        setPublicLookups(window.confirm(
            'Allow public map lookups for this tab? Route coordinates and place searches may be sent to OSRM, Nominatim and Overpass. Cancel to keep them private. You can change this in Settings.'
        ));
    }
    if (!publicLookupsAllowed()) throw new Error('Public map lookups are disabled in Settings.');
    return fetch(input, { ...options, credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error' });
}
