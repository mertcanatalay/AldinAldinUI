import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

/** Giriş gerektiren sayfalar. role verilirse o role sahip olmak gerekir. */
export function RequireAuth({ role }: { role?: UserRole }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to="/forbidden" replace />;
  return <Outlet />;
}

/** Alışveriş sayfaları yalnızca alıcı/misafir içindir; satıcı hesabı sadece satış panelini kullanır. */
export function NoSeller() {
  const { user } = useAuth();
  if (user?.role === 'seller') return <Navigate to="/seller" replace />;
  return <Outlet />;
}

/** Giriş yapmış kullanıcıyı auth sayfalarından uzak tutar. */
export function GuestOnly() {
  const { user } = useAuth();
  if (user) return <Navigate to={user.role === 'seller' ? '/seller' : '/'} replace />;
  return <Outlet />;
}
