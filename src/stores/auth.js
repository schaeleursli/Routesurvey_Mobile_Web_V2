import { defineStore } from 'pinia';
import Cookies from 'js-cookie';
import auth_controller from '@/controllers/auth/auth_controller';
import tokenManager from '@/utils/token-manager';

const renewals = new WeakMap();

export const DISCLAIMER_VERSION = "2026-01-30-v1";

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        token: Cookies.get('l_t') || null,
        isAuthenticated: !!Cookies.get('l_t'),
        isLoading: false,
        error: null,
        disclaimerAcceptedVersion: localStorage.getItem('disclaimerAcceptedVersion') || null
    }),

    getters: {
        currentUser: (state) => state.user,
        isLoggedIn: (state) => state.isAuthenticated,
        isDisclaimerAccepted: (state) => state.disclaimerAcceptedVersion === DISCLAIMER_VERSION
    },

    actions: {
        /**
         * Initialize auth state (e.g. fetch user profile if token exists)
         */
        async init() {
            if (this.token) {
                tokenManager.init();

                // Fetch user data if we have a token but no user data
                if (!this.user) {
                    await this.fetchUserProfile();
                }
            }
        },

        /**
         * Fetch current user profile
         */
        async fetchUserProfile() {
            try {
                this.isLoading = true;

                const revision = auth_controller.sessionRevision;
                const res = await auth_controller.getCurrentUserData();
                if (revision !== auth_controller.sessionRevision) return { success: false, stale: true };
                if (Cookies.get('l_t') && res?.result === true && res.data && typeof res.data === 'object' && !Array.isArray(res.data)) {
                    this.token = Cookies.get('l_t');
                    this.isAuthenticated = Boolean(this.token);
                    this.user = res.data;
                    return { success: true, data: res.data };
                } else {
                    return { success: false, message: res?.message || 'Failed to fetch profile' };
                }
            } catch (err) {
                console.error('Fetch profile error:', err);
                return { success: false, message: err.message };
            } finally {
                this.isLoading = false;
            }
        },

        /**
         * Login with email and password
         * @param {string} email 
         * @param {string} password 
         * @param {boolean} remember 
         */
        async login(email, password, remember = false) {
            this.isLoading = true;
            this.error = null;

            try {
                const res = await auth_controller.loginWithCredentials(email, password, remember);

                if (res.result) {
                    const profile = await this.fetchUserProfile();
                    if (!profile.success || !this.isAuthenticated) {
                        if (!profile.stale) this.clearSession();
                        return { success: false, message: 'Could not verify the signed-in profile.' };
                    }
                    return { success: true };
                } else {
                    this.error = res.message;
                    return { success: false, message: res.message };
                }
            } catch (err) {
                console.error('Login action error:', err);
                this.error = 'An unexpected error occurred';
                return { success: false, message: this.error };
            } finally {
                this.isLoading = false;
            }
        },


        /**
         * Logout user
         */
        clearSession() {
            auth_controller.purgeAuth();
            this.resetSessionState();
        },

        resetSessionState() {
            this.user = null;
            this.token = null;
            this.isAuthenticated = false;
            renewals.delete(this);
        },

        async logout() {
            try {
                await auth_controller.logout();
            } finally {
                this.resetSessionState();
            }
        },

        /**
         * Update user info
         * @param {Object} data 
         */
        async updateUserInfo(data) {
            try {
                this.isLoading = true;
                const res = await auth_controller.updateUserInfo(data);

                if (res.result) {
                    // Update local user state if successful
                    if (this.user) {
                        if (data.Imperial !== undefined) this.user.imperial = data.Imperial;
                        if (data.FirstName) this.user.firstName = data.FirstName;
                        if (data.LastName) this.user.lastName = data.LastName;
                        if (data.AboutMe !== undefined) this.user.aboutMe = data.AboutMe;
                        if (data.Skills !== undefined) this.user.skills = data.Skills;
                        if (data.SurveyTypes !== undefined) this.user.surveyTypes = data.SurveyTypes;
                    }
                    return { success: true, message: res.message };
                } else {
                    return { success: false, message: res.message };
                }
            } catch (err) {
                console.error('Update user info error:', err);
                return { success: false, message: err.message };
            } finally {
                this.isLoading = false;
            }
        },

        async checkUserTrailExpired() {
            try {
                const res = await auth_controller.isUserTrailExpired();
                // Optionally update state if we want to track this in store
                return res;
            } catch (err) {
                console.error('Check trail expired error:', err);
                return { result: false, message: err.message };
            }
        },

        async getUsers() {
            try {
                this.isLoading = true;
                const res = await auth_controller.getUsers();
                return res;
            } catch (err) {
                console.error('Get users error:', err);
                return { result: false, message: err.message };
            } finally {
                this.isLoading = false;
            }
        },

        async addUser(userData) {
            try {
                this.isLoading = true;
                const res = await auth_controller.addUser(userData);
                return res;
            } catch (err) {
                console.error('Add user error:', err);
                return { result: false, message: err.message };
            } finally {
                this.isLoading = false;
            }
        },

        async updateCompanyInfo(companyData) {
            try {
                this.isLoading = true;
                const res = await auth_controller.updateCompanyInfo(companyData);
                return res;
            } catch (err) {
                console.error('Update company info error:', err);
                return { result: false, message: err.message };
            } finally {
                this.isLoading = false;
            }
        },

        async refreshToken() {
            if (renewals.has(this)) return renewals.get(this);
            const operation = this.renewSession();
            renewals.set(this, operation);
            try {
                return await operation;
            } finally {
                if (renewals.get(this) === operation) renewals.delete(this);
            }
        },

        async renewSession() {
            const revision = auth_controller.sessionRevision;
            try {
                const result = await auth_controller.refreshToken();
                if (revision !== auth_controller.sessionRevision) return { success: false };
                const token = Cookies.get('l_t');
                if (result?.result && token) {
                    this.token = token;
                    this.isAuthenticated = true;
                    tokenManager.init();
                    return { success: true };
                }
            } catch (error) {
                if (revision !== auth_controller.sessionRevision) return { success: false };
                // A temporary network failure during proactive renewal can be retried.
                if (error.isAxiosError && (!error.response || error.response.status >= 500)) return { success: false };
            }
            const active = Boolean(this.user);
            this.clearSession();
            if (active) window.dispatchEvent(new Event('rs-session-expired'));
            return { success: false };
        },

        async completeOnboarding(data) {
            this.isLoading = true;
            try {
                const res = await auth_controller.completeOnboarding(data);
                if (res.result) {
                    // Update local user
                    if (this.user) {
                        this.user.onboarding_completed_at = new Date().toISOString();
                    }
                    return { success: true };
                }
                return { success: false, message: res.message };
            } catch (err) {
                return { success: false, message: err.message };
            } finally {
                this.isLoading = false;
            }
        },

        acceptDisclaimer() {
            localStorage.setItem('disclaimerAcceptedVersion', DISCLAIMER_VERSION);
            this.disclaimerAcceptedVersion = DISCLAIMER_VERSION;
            return { success: true };
        }
    }
});
