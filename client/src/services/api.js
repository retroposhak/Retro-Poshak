import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Auto-refresh on 401 ─────────────────────────
let isRefreshing = false;
let pendingQueue = [];

function flushQueue(error, resolved) {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(resolved);
  });
  pendingQueue = [];
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config || {};
    const status = error.response?.status;
    const url = original.url || '';

    const isRefreshRequest = url.includes('/auth/refresh');
    const isAuthRequest = url.includes('/auth/login') || url.includes('/auth/register');
    const isMeRequest = url.includes('/auth/me');

    // Only log unexpected errors (silence guest 401 on /auth/me)
    if (!(isMeRequest && status === 401)) {
      console.error(`API Error [${status}] on ${url}:`, error.response?.data || error.message);
    }

    if (
      status === 401 &&
      original &&
      !original._retry &&
      !isRefreshRequest &&
      !isAuthRequest &&
      !isMeRequest
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then(() => api(original));
      }

      original._retry = true;
      isRefreshing = true;

      try {
        await api.post('/auth/refresh');
        flushQueue(null, true);
        return api(original);
      } catch (refreshErr) {
        flushQueue(refreshErr, null);
        window.dispatchEvent(new CustomEvent('auth:expired'));
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;