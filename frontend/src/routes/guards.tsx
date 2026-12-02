import { Link, Navigate, useLocation } from 'react-router-dom';
import { buttonStyles } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { LoadingState } from '@/components/shared/states';
import type { Role } from '@/types';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingState />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return <>{children}</>;
}

export function RoleRoute({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) {
    return user ? (
      <main className="container-page flex min-h-screen max-w-xl flex-col items-start justify-center gap-5">
        <p className="text-sm font-semibold text-primary-700">Akses terbatas</p>
        <h1 className="text-3xl">Halaman ini tidak tersedia untuk akun Anda.</h1>
        <p className="text-slate-600">Kembali ke portal sesuai peran akun untuk melanjutkan.</p>
        <Link to="/dashboard" className={buttonStyles()}>
          Kembali ke portal
        </Link>
      </main>
    ) : (
      <Navigate to="/login" replace />
    );
  }
  return <>{children}</>;
}

export function GuestRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingState />
      </div>
    );
  }
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export function HomeRedirect() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <LoadingState />;
  if (!user) return <Navigate to="/" replace />;
  if (user.role === 'applicant') return <Navigate to="/siswa/dashboard" replace />;
  if (user.role === 'committee') return <Navigate to="/panitia/dashboard" replace />;
  return <Navigate to="/admin/dashboard" replace />;
}
