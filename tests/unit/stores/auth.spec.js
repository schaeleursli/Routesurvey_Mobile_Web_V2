import { setActivePinia, createPinia } from 'pinia';
import { useAuthStore } from '@/stores/auth';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import axios from 'axios';
import Cookies from 'js-cookie';
import auth_controller from '@/controllers/auth/auth_controller';

// Mock dependencies
vi.mock('@/controllers/auth/auth_controller');
vi.mock('js-cookie');
vi.mock('axios');
vi.mock('@/utils/token-manager', () => ({
    default: {
        init: vi.fn(),
        stop: vi.fn()
    }
}));

describe('AuthStore', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        vi.clearAllMocks();
        Cookies.get.mockReturnValue(null);
    });

    it('initializes with no user and no token by default', () => {
        const store = useAuthStore();
        expect(store.user).toBeNull();
        expect(store.token).toBeNull();
        expect(store.isAuthenticated).toBe(false);
    });

    it('login success sets token and authenticated state', async () => {
        const store = useAuthStore();
        Cookies.get.mockReturnValue('mock-token'); // Simulate cookie being set by controller
        auth_controller.loginWithCredentials.mockResolvedValue({ result: true });
        auth_controller.getCurrentUserData.mockResolvedValue({ result: true, data: { id: 1 } });

        const result = await store.login('test@example.com', 'password');

        expect(result.success).toBe(true);
        expect(store.isAuthenticated).toBe(true);
        expect(store.token).toBe('mock-token');
        expect(store.error).toBeNull();
    });

    it('login failure sets error', async () => {
        const store = useAuthStore();
        auth_controller.loginWithCredentials.mockResolvedValue({ result: false, message: 'Invalid credentials' });
        Cookies.get.mockReturnValue(null);

        const result = await store.login('test@example.com', 'wrongpassword');

        expect(result.success).toBe(false);
        expect(store.isAuthenticated).toBe(false);
        expect(store.error).toBe('Invalid credentials');
    });

    it('logout clears state and cookies', async () => {
        const store = useAuthStore();
        store.token = 'mock-token';
        store.isAuthenticated = true;
        store.user = { name: 'User' };

        await store.logout();

        expect(store.token).toBeNull();
        expect(store.isAuthenticated).toBe(false);
        expect(store.user).toBeNull();
        expect(auth_controller.logout).toHaveBeenCalledTimes(1);
    });

    it('init restores session if cookie exists', async () => {
        const store = useAuthStore();
        // state is initialized from cookies in the definition, so we need to mock cookie get behavior *before* store creation if we tested that.
        // But here we test the init action.
        // Let's assume the store was created with a token (simulated by state default)
        store.token = 'existing-token';

        await store.init();

        expect(axios.defaults.headers.common['Authorization']).toBeUndefined();
        expect(auth_controller.getCurrentUserData).toHaveBeenCalled();
    });

    it('rejects a sign-in that cannot load a real profile', async () => {
        const store = useAuthStore();
        Cookies.get.mockReturnValue('unverified');
        auth_controller.loginWithCredentials.mockResolvedValue({ result: true });
        auth_controller.getCurrentUserData.mockResolvedValue({ result: true, data: null });
        const result = await store.login('test@example.com', 'password');
        expect(result.success).toBe(false);
        expect(store.isAuthenticated).toBe(false);
        expect(auth_controller.purgeAuth).toHaveBeenCalled();
    });

    describe('Token Refresh', () => {
        it('coalesces concurrent refreshes from the timer and API clients', async () => {
            const store = useAuthStore();
            Cookies.get.mockReturnValue('renewed');
            auth_controller.refreshToken.mockResolvedValue({ result: true });
            const results = await Promise.all([store.refreshToken(), store.refreshToken()]);
            expect(results.every(result => result.success)).toBe(true);
            expect(auth_controller.refreshToken).toHaveBeenCalledTimes(1);
        });

        it('refreshToken success updates token', async () => {
            const store = useAuthStore();
            auth_controller.refreshToken.mockResolvedValue({ result: true });
            Cookies.get.mockReturnValue('new-refreshed-token');

            const result = await store.refreshToken();

            expect(result.success).toBe(true);
            expect(store.token).toBe('new-refreshed-token');
        });

        it('refreshToken failure clears state', async () => {
            const store = useAuthStore();
            store.token = 'old-token';
            store.isAuthenticated = true;

            auth_controller.refreshToken.mockResolvedValue({ result: false });
            const result = await store.refreshToken();
            expect(result.success).toBe(false);
            expect(store.token).toBeNull();
            expect(store.isAuthenticated).toBe(false);

            // Test 2: Error (which usually happens on 401 interceptor in real world, but here called directly)
            auth_controller.refreshToken.mockRejectedValue(new Error('Refresh failed'));

            const resultError = await store.refreshToken();
            expect(resultError.success).toBe(false);
            expect(store.token).toBeNull();
            expect(store.isAuthenticated).toBe(false);
        });
    });

    describe('User Profile', () => {
        it('fetchUserProfile success updates user', async () => {
            const store = useAuthStore();
            Cookies.get.mockReturnValue('verified-token');
            const mockUser = { id: 1, name: 'Test' };
            auth_controller.getCurrentUserData.mockResolvedValue({ result: true, data: mockUser });

            const result = await store.fetchUserProfile();

            expect(result.success).toBe(true);
            expect(store.user).toEqual(mockUser);
        });

        it('does not restore a stale profile after logout', async () => {
            const store = useAuthStore();
            Cookies.get.mockReturnValue('old');
            auth_controller.getCurrentUserData.mockResolvedValue({ result: true, data: { id: 1 } });
            const pending = store.fetchUserProfile();
            auth_controller.sessionRevision++;
            expect((await pending).success).toBe(false);
            expect(store.user).toBeNull();
        });

        it('does not treat a stale mock cookie as proof of identity', async () => {
            Cookies.get.mockImplementation(key => key === 'is_mock' ? 'true' : null);
            auth_controller.getCurrentUserData.mockResolvedValue({ result: false });
            const store = useAuthStore();
            expect((await store.fetchUserProfile()).success).toBe(false);
            expect(store.user).toBeNull();
        });
    });

    it('loads the authenticated profile after login', async () => {
        const store = useAuthStore();
        const user = { id: 2, firstName: 'Operator' };
        auth_controller.loginWithCredentials.mockResolvedValue({ result: true });
        auth_controller.getCurrentUserData.mockResolvedValue({ result: true, data: { id: 1 } });
        auth_controller.getCurrentUserData.mockResolvedValue({ result: true, data: user });
        Cookies.get.mockImplementation(key => key === 'l_t' ? 'session' : null);
        expect((await store.login('operator@example.test', 'test')).success).toBe(true);
        expect(store.user).toEqual(user);
        expect(store.token).toBe('session');
        expect(store.isAuthenticated).toBe(true);
    });

    describe('Update Info', () => {
        it('updateUserInfo updates local state on success', async () => {
            const store = useAuthStore();
            store.user = { firstName: 'Old', lastName: 'Name' };

            auth_controller.updateUserInfo.mockResolvedValue({ result: true });

            await store.updateUserInfo({ FirstName: 'New' });

            expect(store.user.firstName).toBe('New');
            expect(store.user.lastName).toBe('Name');
        });
    });

    describe('Onboarding', () => {
        it('completeOnboarding success updates local state', async () => {
            const store = useAuthStore();
            store.user = { onboarding_completed_at: null };

            auth_controller.completeOnboarding.mockResolvedValue({ result: true });

            const result = await store.completeOnboarding({ some: 'data' });

            expect(result.success).toBe(true);
            expect(store.user.onboarding_completed_at).not.toBeNull();
        });

        it('completeOnboarding failure returns error', async () => {
            const store = useAuthStore();
            store.user = { onboarding_completed_at: null };

            auth_controller.completeOnboarding.mockResolvedValue({ result: false, message: 'Failed' });

            const result = await store.completeOnboarding({ some: 'data' });

            expect(result.success).toBe(false);
            expect(store.user.onboarding_completed_at).toBeNull();
        });

        it('does not bypass onboarding when a stale mock cookie exists', async () => {
            Cookies.get.mockImplementation(key => key === 'is_mock' ? 'true' : null);
            auth_controller.completeOnboarding.mockResolvedValue({ result: false, message: 'Denied' });
            const store = useAuthStore();
            expect(await store.completeOnboarding({})).toEqual({ success: false, message: 'Denied' });
            expect(auth_controller.completeOnboarding).toHaveBeenCalledWith({});
        });
    });

    describe('Trail Expiration', () => {
        it('checkUserTrailExpired returns controller result', async () => {
            const store = useAuthStore();
            auth_controller.isUserTrailExpired.mockResolvedValue({ result: true, expired: true });

            const result = await store.checkUserTrailExpired();

            expect(result.result).toBe(true);
            expect(result.expired).toBe(true);
        });
    });
});
