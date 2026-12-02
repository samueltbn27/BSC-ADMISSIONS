import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { STATUS_LABEL } from '@/lib/utils';
import type { AdminDashboard } from '@/types';
import { ErrorState, PageHeader, LoadingState } from '@/components/shared/states';
export default function AdminDashboard() {
  const dashboard = useQuery({
    queryKey: ['dashboard', 'admin'],
    queryFn: () => api.get<AdminDashboard>('/dashboard/admin'),
  });
  if (dashboard.isLoading) return <LoadingState />;
  if (dashboard.isError) return <ErrorState onRetry={() => dashboard.refetch()} />;
  const d = dashboard.data!;
  return (
    <div>
      <PageHeader
        title="Ringkasan administrasi"
        description="Kelola informasi penerimaan dan pantau aktivitas sistem."
      />
      <div className="metric-strip">
        {[
          ['Pengguna', d.totalUsers],
          ['Pendaftar', d.totalApplicants],
          ['Periode aktif', d.periods.filter((p) => p.is_active).length],
          ['Pengumuman', d.announcementCount],
        ].map(([label, n]) => (
          <div key={label}>
            <p className="text-sm text-slate-600">{label}</p>
            <strong>{n}</strong>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-600">
        Ringkasan mencakup hingga 100 akun dan pendaftar terbaru.
      </p>
      <section className="my-7 grid gap-4 md:grid-cols-3">
        {[
          {
            to: '/admin/periode',
            title: 'Periode penerimaan',
            text: 'Lihat jadwal dan ketersediaan periode.',
          },
          {
            to: '/admin/petugas',
            title: 'Petugas penerimaan',
            text: 'Kelola akun panitia penerimaan.',
          },
          {
            to: '/admin/audit-log',
            title: 'Jejak aktivitas',
            text: 'Telusuri aktivitas dan hasil akses.',
          },
        ].map((i) => (
          <Link key={i.to} to={i.to} className="panel group p-6 hover:border-primary-600">
            <ArrowRight className="mb-5 h-5 w-5 text-primary-700" />
            <h2 className="text-base font-semibold group-hover:underline">{i.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{i.text}</p>
          </Link>
        ))}
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        {[
          {
            title: 'Pengguna menurut peran',
            values: d.roleCounts,
            labels: {
              applicant: 'Calon siswa',
              committee: 'Panitia',
              admin: 'Administrator',
            } as Record<string, string>,
          },
          { title: 'Pendaftaran menurut status', values: d.statusCounts, labels: STATUS_LABEL },
        ].map((s) => (
          <section key={s.title} className="panel p-6">
            <h2 className="mb-5 text-lg font-semibold">{s.title}</h2>
            <dl className="divide-y divide-slate-100">
              {Object.entries(s.values).map(([k, n]) => (
                <div key={k} className="flex justify-between gap-3 py-3 text-sm">
                  <dt className="text-slate-600">
                    {s.labels[k] ?? (k === 'belum_ada_aplikasi' ? 'Belum mendaftar' : k)}
                  </dt>
                  <dd className="font-semibold tabular-nums">{n}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
