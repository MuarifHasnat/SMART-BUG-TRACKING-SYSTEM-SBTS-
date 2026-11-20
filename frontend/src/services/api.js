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
  }
  window.dispatchEvent(new Event('sbts:auth-change'));
}

export async function api(path, options = {}) {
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
    timeoutId = setTimeout(() => controller.abort(), options.timeout || 12000);
  }

  try {
    const response = await fetch(apiUrl(path.startsWith('/api') ? path : `/api${path}`), {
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
}

export const authApi = {
  login: (credentials, options = {}) =>
    api('/auth/login', { method: 'POST', body: JSON.stringify(credentials), timeout: 15000, ...options }),
  logout: (options = {}) =>
    api('/auth/logout', { method: 'POST', timeout: 8000, ...options }),
  me: (options = {}) =>
    api('/auth/me', { timeout: 15000, ...options }),
};
