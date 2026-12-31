import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  // Still verifying the session → don't render the admin page yet
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-pulse text-ink-mute text-sm font-cond tracking-wide2 uppercase">
          Checking permissions…
        </div>
      </div>
    );
  }

  // Guest → login
  if (!isAuthenticated) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  // Logged in, but not admin → home
  if (!isAdmin) return <Navigate to="/" replace />;

  return children;
}