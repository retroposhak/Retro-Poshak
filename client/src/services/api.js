import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// ── Auto-refresh on 401 ─────────────────────────
let isRefreshing = false;
let pendingQueue = [];
let expiredDispatched = false;

function flushQueue(error) {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve();
  });
  pendingQueue = [];
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config || {};
    const status = error.response?.status;
    const url = original.url || '';

    const isRefresh = url.includes('/auth/refresh');
    const isAuth = url.includes('/auth/login') || url.includes('/auth/register');
    const isMe = url.includes('/auth/me');
    const isSession = url.includes('/auth/session');
    const isLogout = url.includes('/auth/logout');

    // Silence known-benign 401s (session is public but kept defensive)
    const silence =
      (isSession && status === 401) ||
      (isMe && status === 401) ||
      (isRefresh && status === 401) ||
      (isAuth && status === 401);

    if (!silence && status !== 401) {
      console.warn(`API ${status} on ${url}:`, error.response?.data?.message || error.message);
    }

    // Never auto-refresh the public / session / logout routes
    if (
      status === 401 &&
      original &&
      !original._retry &&
      !isRefresh &&
      !isAuth &&
      !isMe &&
      !isSession &&
      !isLogout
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
        flushQueue(null);
        return api(original);
      } catch (refreshErr) {
        flushQueue(refreshErr);
        if (!expiredDispatched) {
          expiredDispatched = true;
          window.dispatchEvent(new CustomEvent('auth:expired'));
          setTimeout(() => { expiredDispatched = false; }, 2000);
        }
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;