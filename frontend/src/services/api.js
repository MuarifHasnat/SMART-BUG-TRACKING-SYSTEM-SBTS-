const TOKEN_KEY = 'sbts_token';
export const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function apiUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export function getToken() {
  return (
    window.sessionStorage.getItem(TOKEN_KEY) ||
    window.sessionStorage.getItem('auth_token') ||
    window.localStorage.getItem(TOKEN_KEY) ||
    window.localStorage.getItem('auth_token') ||
    window.localStorage.getItem('token') ||
    null
  );
}

export function setToken(token, remember = true) {
  if (token) {
    const storage = remember ? window.localStorage : window.sessionStorage;
    const otherStorage = remember ? window.sessionStorage : window.localStorage;
    storage.setItem(TOKEN_KEY, token);
    storage.setItem('auth_token', token);
    otherStorage.removeItem(TOKEN_KEY);
    otherStorage.removeItem('auth_token');
  } else {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem('auth_token');
    window.localStorage.removeItem('token');
    window.localStorage.removeItem('auth_user');
  }
  window.dispatchEvent(new Event('sbts:auth-change'));
}

const inflightGetRequests = new Map();

export async function api(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const isGet = method === 'GET';
  const targetUrl = apiUrl(path.startsWith('/api') ? path : `/api${path}`);
  const dedupeKey = isGet ? targetUrl : null;

  if (dedupeKey && inflightGetRequests.has(dedupeKey)) {
    return inflightGetRequests.get(dedupeKey);
  }

  const executeRequest = async () => {
    const headers = new Headers(options.headers || {});
    headers.set('Accept', 'application/json');
    const token = getToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    let timeoutId = null;
    let signal = options.signal;
    if (!signal) {
      const controller = new AbortController();
      signal = controller.signal;
      timeoutId = setTimeout(() => controller.abort(), options.timeout || 90000);
    }

    try {
      const response = await fetch(targetUrl, {
        ...options,
        headers,
        signal,
      });
      const payload = response.status === 204 ? null : await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 401) {
          setToken(null);
        }
        const error = new Error(payload?.message || `Request failed (${response.status})`);
        error.status = response.status;
        error.errors = payload?.errors || {};
        throw error;
      }
      return payload;
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error('Network request timed out. Please check that the backend server is running.');
      }
      throw err;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  };

  const promise = executeRequest();
  if (dedupeKey) {
    inflightGetRequests.set(dedupeKey, promise);
    promise.finally(() => {
      inflightGetRequests.delete(dedupeKey);
    });
  }

  return promise;
}

export const authApi = {
  login: (credentials, options = {}) =>
    api('/auth/login', { method: 'POST', body: JSON.stringify(credentials), timeout: 30000, ...options }),
  logout: (options = {}) =>
    api('/auth/logout', { method: 'POST', timeout: 15000, ...options }),
  me: (options = {}) =>
    api('/auth/me', { timeout: 30000, ...options }),
};

export function resolveAvatarUrl(url) {
  if (!url) return null;
  if (url.startsWith('blob:') || url.startsWith('data:')) return url;
  if (url.includes('/storage/')) {
    const rel = url.slice(url.indexOf('/storage/'));
    return API_BASE_URL ? `${API_BASE_URL}${rel}` : rel;
  }
  return url;
}
