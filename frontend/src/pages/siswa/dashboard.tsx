import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, Square, FileCheck2 } from 'lucide-react';
import { api } from '@/lib/api';
import type { StudentDashboard, ApplicationDetail } from '@/types';
import { buttonStyles } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState, ErrorState, PageHeader, LoadingState } from '@/components/shared/states';
import { StatusBadge } from '@/components/shared/status-badge';
export default function SiswaDashboard() {
  const dashboard = useQuery({
    queryKey: ['dashboard', 'siswa'],
    queryFn: () => api.get<StudentDashboard>('/dashboard/siswa'),
  });
  const current =
    dashboard.data?.applications.find((a) => a.status !== 'withdrawn') ??
    dashboard.data?.applications[0];
  const detail = useQuery({
    queryKey: ['applications', current?.id],
    queryFn: () => api.get<ApplicationDetail>('/pendaftaran/' + current!.id),
    enabled: !!current,
  });
  if (dashboard.isLoading || detail.isLoading) return <LoadingState />;
  if (dashboard.isError) return <ErrorState onRetry={() => dashboard.refetch()} />;
  const { profile, applications, majors, periods, documentTypes } = dashboard.data!;
  const profileComplete = Boolean(
    profile?.full_name &&
    profile.birthplace &&
    profile.birth_date &&
    profile.gender &&
    profile.address &&
    profile.phone
  );
  const required = documentTypes.filter((t) => t.is_required && t.is_active);
  const documentsComplete =
    !!current &&
    !!detail.data &&
    required.every((t) =>
      detail.data.documents.some(
        (d) => d.document_type_id === t.id && d.verification_status !== 'correction_requested'
      )
    );
  const verified =
    !!current && ['verified', 'selection_in_progress', 'completed'].includes(current.status);
  const steps = [
    { label: 'Biodata', done: profileComplete },
    { label: 'Jurusan', done: !!current },
    { label: 'Dokumen', done: documentsComplete },
    { label: 'Kirim', done: Boolean(detail.data?.application.submitted_at) },
    { label: 'Verifikasi', done: verified },
  ];
  const next = !profileComplete
    ? {
        title: 'Lengkapi biodata diri',
        text: 'Isi identitas dan kontak sebelum mengirim pendaftaran.',
        label: 'Lengkapi biodata',
        to: '/siswa/biodata',
      }
    : !current
      ? {
          title: 'Lanjutkan pendaftaran',
          text: 'Pilih periode dan program keahlian untuk memulai.',
          label: 'Buat pendaftaran',
          to: '/siswa/pendaftaran',
        }
      : current.status === 'correction_requested'
        ? {
            title: 'Ada berkas yang perlu diperbaiki',
            text: 'Baca catatan panitia, perbaiki berkas terkait, lalu kirim kembali.',
            label: 'Lihat catatan panitia',
            to: '/siswa/status?app=' + current.id,
          }
        : current.status === 'draft'
          ? {
              title: documentsComplete
                ? 'Periksa dan kirim pendaftaran'
                : 'Lengkapi berkas pendaftaran',
              text: documentsComplete
                ? 'Biodata dan dokumen siap diperiksa kembali sebelum dikirim.'
                : 'Unggah dokumen wajib agar pendaftaran dapat dikirim.',
              label: documentsComplete ? 'Periksa pendaftaran' : 'Kelola dokumen',
              to: documentsComplete
                ? '/siswa/pendaftaran/' + current.id
                : '/siswa/dokumen?app=' + current.id,
            }
          : current.status === 'withdrawn'
            ? {
                title: 'Pendaftaran telah ditarik',
                text: 'Lihat riwayat pendaftaran untuk informasi lebih lanjut.',
                label: 'Lihat riwayat',
                to: '/siswa/status?app=' + current.id,
              }
            : {
                title: verified ? 'Berkas telah terverifikasi' : 'Pendaftaran sedang diproses',
                text: verified
                  ? 'Pantau tahap berikutnya dan hasil yang telah dipublikasikan.'
                  : 'Panitia akan memeriksa data dan dokumen. Pantau catatannya di sini.',
                label: 'Lihat status pendaftaran',
                to: '/siswa/status?app=' + current.id,
              };
  const firstPending = steps.findIndex((s) => !s.done);
  return (
    <div>
      <PageHeader
        title={
          profile?.full_name
            ? 'Selamat datang, ' + profile.full_name.split(' ')[0]
            : 'Selamat datang di portal siswa'
        }
        description="Selesaikan pendaftaranmu, satu langkah dalam satu tempat."
      />
      <section className="panel mb-7 p-6 sm:p-7" aria-label="Kemajuan pendaftaran">
        <ol className="step-list">
          {steps.map((s, i) => (
            <li key={s.label} aria-current={i === firstPending ? 'step' : undefined}>
              <span
                className={'step-marker ' + (s.done ? 'done' : i === firstPending ? 'current' : '')}
              >
                {s.done ? <Check className="h-4 w-4" aria-label="Selesai" /> : i + 1}
              </span>
              <div>
                <p className="text-sm font-semibold">{s.label}</p>
                <p className="mt-1 text-xs text-slate-600">
                  {s.done ? 'Selesai' : i === 2 && detail.isLoading ? 'Memuat…' : 'Belum selesai'}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="panel p-6 sm:p-7">
          {current && (
            <div className="mb-4">
              <StatusBadge status={current.status} />
            </div>
          )}
          <h2 className="text-2xl font-semibold">{next.title}</h2>
          <p className="mt-3 max-w-lg text-slate-600">{next.text}</p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link to={next.to} className={buttonStyles()}>
              {next.label}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/persyaratan"
              className="py-3 text-sm font-semibold text-primary-700 underline underline-offset-4"
            >
              Lihat persyaratan
            </Link>
          </div>
        </section>
        <section className="panel p-6">
          <h2 className="mb-5 text-base font-semibold">Dokumen yang diperlukan</h2>
          {detail.isError ? (
            <ErrorState
              message="Status dokumen belum dapat dimuat."
              onRetry={() => detail.refetch()}
            />
          ) : (
            <ul className="space-y-4">
              {required.map((t) => {
                const doc = detail.data?.documents.find((d) => d.document_type_id === t.id);
                return (
                  <li key={t.id} className="flex items-start gap-3 text-sm">
                    {doc ? (
                      <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-primary-700" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                    )}
                    <div>
                      {t.name}
                      <span className="mt-1 block text-xs text-slate-600">
                        {doc
                          ? doc.verification_status === 'correction_requested'
                            ? 'Perlu perbaikan'
                            : doc.verification_status === 'approved'
                              ? 'Disetujui'
                              : 'Sudah diunggah'
                          : 'Belum diunggah'}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
      <Card className="mt-7">
        <CardHeader>
          <CardTitle>Pendaftaran saya</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {applications.length === 0 ? (
            <EmptyState message="Belum ada pendaftaran. Buat pendaftaran untuk melihat detail di sini." />
          ) : (
            <div className="table-region" tabIndex={0} role="region" aria-label="Pendaftaran saya">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    {['Tahun ajaran', 'Program keahlian', 'Status', 'Aksi'].map((t) => (
                      <th key={t} className="px-5 py-3 font-medium text-slate-600">
                        {t}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {applications.map((a) => (
                    <tr key={a.id} className="border-t border-slate-100">
                      <td className="px-5 py-4">
                        {periods.find((p) => p.id === a.period_id)?.academic_year ?? '—'}
                      </td>
                      <td className="px-5 py-4 font-medium">
                        {majors.find((m) => m.id === a.major_id)?.name ?? '—'}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          to={'/siswa/pendaftaran/' + a.id}
                          className={buttonStyles('ghost', 'sm')}
                        >
                          Detail
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
