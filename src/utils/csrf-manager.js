import { mainApi } from './apiEndpoints';

class CSRFManager {
  token = null;
  pending = null;
  expires = 0;

  getToken() {
    return Date.now() < this.expires ? this.token : null;
  }

  async init() {
    if (this.getToken()) return this.token;
    if (this.pending) return this.pending;
    // Fetch outside the Axios retry chain. A failed bootstrap must be retryable.
    const request = fetch(mainApi + '/Security/csrf-token', {
      credentials: 'include', cache: 'no-store', redirect: 'error',
      headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000)
    }).then(async response => {
      if (!response.ok) throw new Error('Could not obtain a CSRF token');
      const { token } = await response.json();
      if (typeof token !== 'string' || !token.trim()) throw new Error('Invalid CSRF response');
      if (this.pending !== request) throw new Error('Session changed during CSRF initialization');
      this.token = token;
      this.expires = Date.now() + 30 * 60 * 1000;
      return token;
    }).finally(() => {
      if (this.pending === request) this.pending = null;
    });
    this.pending = request;
    return request;
  }

  refreshToken(previous) {
    if (!previous || this.token === previous) this.token = null;
    return this.init();
  }

  clearToken() {
    this.token = null;
    this.pending = null;
    sessionStorage.removeItem('csrf_token');
  }

  isAvailable() {
    return Boolean(this.getToken());
  }
}

export default new CSRFManager();
