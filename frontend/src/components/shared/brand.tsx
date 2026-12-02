import { Link } from 'react-router-dom';
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="BSC Admissions — Beranda"
      className="inline-flex items-center gap-3 text-primary-900"
    >
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-900 text-2xl font-bold text-white"
      >
        B
      </span>
      <span className="leading-tight">
        <span className="block text-base font-bold tracking-tight">BSC Admissions</span>
        <span className="mt-1 block text-xs text-slate-600">
          {compact ? 'Portal penerimaan siswa' : 'SMK Bina Sarana Cendekia'}
        </span>
      </span>
    </Link>
  );
}
export function EnvironmentNotice() {
  return import.meta.env.VITE_APP_ENV === 'production' ? null : (
    <p className="py-4 text-xs text-slate-600">Lingkungan pengujian · Gunakan data sintetis.</p>
  );
}
