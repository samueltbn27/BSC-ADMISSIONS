import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { StaffDashboard } from '@/types';
import { buttonStyles } from '@/components/ui/button';
import { ErrorState, PageHeader, LoadingState } from '@/components/shared/states';
import { StatusBadge } from '@/components/shared/status-badge';
export default function PanitiaDashboard() {
  const dashboard = useQuery({
    queryKey: ['dashboard', 'panitia'],
    queryFn: () => api.get<StaffDashboard>('/dashboard/panitia'),
  });
  if (dashboard.isLoading) return <LoadingState />;
  if (dashboard.isError) return <ErrorState onRetry={() => dashboard.refetch()} />;
  const { counts, total, recent } = dashboard.data!;
  return (
    <div>
      <PageHeader
        title="Kelola pendaftaran"
        description="Tinjau berkas dan tindak lanjuti pendaftaran yang masuk."
        action={
          <Link to="/panitia/verifikasi" className={buttonStyles()}>
            Buka antrean verifikasi
          </Link>
        }
      />
      <div className="metric-strip">
        {[
          ['Pendaftar', total],
          ['Menunggu pemeriksaan', (counts.submitted ?? 0) + (counts.under_review ?? 0)],
          ['Perlu perbaikan', counts.correction_requested ?? 0],
          ['Terverifikasi', counts.verified ?? 0],
        ].map(([label, n]) => (
          <div key={label}>
            <p className="text-sm text-slate-600">{label}</p>
            <strong>{n}</strong>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-600">
        Ringkasan mencakup hingga 100 pendaftar terbaru. Gunakan daftar untuk penelusuran lengkap.
      </p>
      <section className="panel mt-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold">Pendaftar terbaru</h2>
          <Link to="/panitia/pendaftaran" className={buttonStyles('ghost', 'sm')}>
            Lihat semua
          </Link>
        </div>
        <div className="table-region" role="region" aria-label="Pendaftar terbaru" tabIndex={0}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                {['Nama pendaftar', 'Status', 'Dibuat', 'Aksi'].map((t) => (
                  <th key={t} className="px-6 py-3 font-medium text-slate-600">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map((a) => (
                <tr key={a.user_id} className="border-t border-slate-100">
                  <td className="px-6 py-4 font-medium">{a.full_name}</td>
                  <td className="px-6 py-4">
                    {a.status ? (
                      <StatusBadge status={a.status} />
                    ) : (
                      <span className="text-slate-600">Belum mendaftar</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-slate-600">{formatDate(a.created_at)}</td>
                  <td className="px-6 py-4">
                    {a.application_id ? (
                      <Link
                        to={'/panitia/pendaftaran/' + a.application_id}
                        className={buttonStyles('outline', 'sm')}
                      >
                        Tinjau
                      </Link>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
              {!recent.length && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-600">
                    Belum ada pendaftar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
