import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

const PUBLIC_AUTH_ROUTES = ['/login', '/signup'];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  const refreshUser = useCallback(async () => {
    try {
      const me = await authService.session();
      setUser(me);
      return me;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  // Bootstrap session once on mount — /auth/session never 401s
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const me = await authService.session();
        if (alive) setUser(me);
      } catch {
        if (alive) setUser(null);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  // Re-verify when navigating from auth pages to protected routes
  useEffect(() => {
    if (!PUBLIC_AUTH_ROUTES.includes(location.pathname) && !user && !loading) {
      authService.session().then((u) => u && setUser(u)).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  const login = async (email, password) => {
    const u = await authService.login(email, password);
    setUser(u);
    return u;
  };

  const signup = async (payload) => {
    const u = await authService.register(payload);
    setUser(u);
    return u;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  };

  const updateProfile = async (payload) => {
    const u = await authService.updateProfile(payload);
    setUser(u);
    return u;
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    login,
    signup,
    logout,
    updateProfile,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}