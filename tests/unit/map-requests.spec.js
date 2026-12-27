import { afterEach, expect, it, vi } from 'vitest';

const lookup = 'https://nominatim.openstreetmap.org/reverse?lat=1&lon=2';

afterEach(() => {
    sessionStorage.removeItem('rs.publicMapLookups');
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetModules();
});

it('never sends coordinates after declining public lookups', async () => {
    const send = vi.fn();
    const ask = vi.fn(() => false);
    vi.stubGlobal('confirm', ask);
    vi.stubGlobal('fetch', send);
    const { mapRequest } = await import('@/services/mapRequests');
    await expect(mapRequest(lookup)).rejects.toThrow('disabled');
    await expect(mapRequest('https://router.project-osrm.org/nearest/v1/driving/1,2')).rejects.toThrow('disabled');
    expect(ask).toHaveBeenCalledTimes(1);
    expect(send).not.toHaveBeenCalled();
});

it('honors revocation and omits credentials when sending an allowed lookup', async () => {
    const send = vi.fn();
    vi.stubGlobal('fetch', send);
    const { mapRequest, setPublicLookups } = await import('@/services/mapRequests');
    setPublicLookups(true);
    await mapRequest(lookup);
    expect(send).toHaveBeenCalledWith(lookup, { credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error' });
    setPublicLookups(false);
    await expect(mapRequest(lookup)).rejects.toThrow('disabled');
    expect(send).toHaveBeenCalledTimes(1);
});

it('keeps private lookups on the application origin despite an old opt-in', async () => {
    vi.stubEnv('VITE_PRIVATE_MAP_SERVICES', 'true');
    sessionStorage.setItem('rs.publicMapLookups', 'yes');
    const send = vi.fn();
    vi.stubGlobal('fetch', send);
    const { mapRequest } = await import('@/services/mapRequests');
    await mapRequest(lookup);
    await mapRequest('https://router.project-osrm.org/route/v1/driving/1,2;3,4');
    await mapRequest('https://overpass-api.de/api/interpreter?data=abc');
    expect(send.mock.calls.map(([url]) => url)).toEqual([
        '/geo/nominatim/reverse?lat=1&lon=2', '/geo/osrm/route/v1/driving/1,2;3,4', '/geo/overpass/api/interpreter?data=abc'
    ]);
});
