import axios from 'axios';
import authController from '@/controllers/auth/auth_controller';
import Cookies from 'js-cookie';
import { useAuthStore } from '@/stores/auth';
import csrfManager from '@/utils/csrf-manager';
import { mainApi, matchesApi } from './apiEndpoints';

const mutation = method => ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method?.toUpperCase());
const sessionAction = /\/(?:Token\/(?:refresh|logout|revoke-all)|Users\/(?:LoginMain|LoginAdmin|LoginWithPhoneNumber|CheckMfaStatus)|Mfa\/Login)\/?$/i;

export function installSession(client, base) {
  client.interceptors.request.use(async config => {
    const uri = client.getUri(config);
    if (!matchesApi(uri, base)) return config;
    const path = new URL(uri, location.origin).pathname;
    config.rsSessionAction = sessionAction.test(path);
    if (config.rsSessionAction || path.includes('/Users/GetUserData/')) config.timeout ||= 15000;
    config.rsApi = true;
    config.withCredentials = true;
    const revision = authController.sessionRevision;
    const user = Cookies.get('login_user_id');
    if (mutation(config.method)) {
      config.headers['X-CSRF-Token'] = await csrfManager.init();
    }
    if (revision !== authController.sessionRevision || user !== Cookies.get('login_user_id') ||
        (config.rsRetry && (user !== config.rsUser || revision !== config.rsRevision))) {
      throw new Error('RouteSurvey session changed');
    }
    config.rsRevision = revision;
    config.rsUser = user;
    const token = Cookies.get('l_t');
    if (token && (!config.rsSessionAction || /\/Token\/(logout|revoke-all)$/i.test(path))) config.headers.Authorization = 'Bearer ' + token;
    else delete config.headers.Authorization;
    return config;
  });

  client.interceptors.response.use(undefined, async error => {
    const request = error.config;
    const response = error.response;
    if (!request?.rsApi || !response || request.rsRevision !== authController.sessionRevision || request.rsUser !== Cookies.get('login_user_id')) throw error;
    const message = response.data?.message ?? response.data?.detail ?? response.data;
    if (response.status === 403 && !request.rsCsrfRetry && mutation(request.method)
        && /csrf|antiforgery/i.test(message)) {
      request.rsCsrfRetry = true;
      request.rsRetry = true;
      await csrfManager.refreshToken(request.headers['X-CSRF-Token']);
      return client(request);
    }
    // Never refresh an unsuccessful login or a refresh request itself.
    if (response.status !== 401 || request.rsSessionAction || request.rsAuthRetry ||
        !request.headers.Authorization || !request.rsUser) throw error;
    request.rsAuthRetry = true;
    request.rsRetry = true;
    if (request.headers.Authorization === 'Bearer ' + Cookies.get('l_t')) {
      const { success } = await useAuthStore().refreshToken();
      if (!success) throw error;
    }
    if (!Cookies.get('l_t')) throw error;
    return client(request);
  });
}

installSession(axios, mainApi);
export default axios;
