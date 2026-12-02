import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check } from 'lucide-react';
import { api } from '@/lib/api';
import { formatBytes, formatDate } from '@/lib/utils';
import type { Catalog } from '@/types';
import { buttonStyles } from '@/components/ui/button';
import { ErrorState, LoadingState } from '@/components/shared/states';
import { ADMISSION_STEPS, FaqList } from '@/components/shared/admission-content';
export default function Home() {
  const catalog = useQuery({ queryKey: ['catalog'], queryFn: () => api.get<Catalog>('/catalog') });
  const period = catalog.data?.periods.find(
    (p) => p.is_active && new Date(p.opens_at) <= new Date() && new Date(p.closes_at) > new Date()
  );
  return (
    <div>
      <section className="container-page grid items-center gap-10 py-12 md:grid-cols-2 md:gap-14 md:py-20">
        <div>
          <h1 className="max-w-xl text-[42px] font-semibold leading-[1.08] tracking-[-.045em] text-primary-950 sm:text-6xl xl:text-[68px]">
            Penerimaan
            <br />
            Murid Baru
          </h1>
          <p className="mt-6 max-w-lg text-base leading-8 text-slate-600 md:text-lg">
            Mulai langkah berikutnya di SMK Bina Sarana Cendekia. Lengkapi pendaftaran dan pantau
            setiap tahapnya dalam satu portal.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className={buttonStyles('primary', 'lg')}>
              Mulai Pendaftaran
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/alur-pendaftaran" className={buttonStyles('ghost', 'lg', 'px-0 sm:px-4')}>
              Lihat Alur Pendaftaran
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <figure>
          <img
            src="/assets/education-still-life.png"
            alt="Ilustrasi buku terbuka dan perlengkapan belajar"
            width="1536"
            height="1024"
            fetchPriority="high"
            className="aspect-[5/4] w-full rounded-lg object-cover"
          />
          <figcaption className="mt-2 text-right text-xs text-slate-500">
            Ilustrasi pembelajaran
          </figcaption>
        </figure>
      </section>
      {catalog.isLoading ? (
        <LoadingState label="Memuat informasi penerimaan…" />
      ) : catalog.isError ? (
        <ErrorState
          message="Informasi penerimaan belum dapat dimuat."
          onRetry={() => catalog.refetch()}
        />
      ) : (
        <>
          <section className="bg-primary-900 text-white">
            <div className="container-page flex flex-wrap items-center justify-between gap-5 py-7">
              <div>
                <p className="text-sm text-slate-200">Periode pendaftaran</p>
                <h2 className="mt-1 text-xl font-semibold">
                  {period ? 'Tahun ajaran ' + period.academic_year : 'Belum ada periode terbuka'}
                </h2>
              </div>
              {period ? (
                <div className="flex flex-wrap items-center gap-5">
                  <p className="text-sm text-slate-100">
                    {formatDate(period.opens_at)} — {formatDate(period.closes_at)}
                  </p>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-medium">
                    Pendaftaran dibuka
                  </span>
                </div>
              ) : (
                <Link to="/jadwal" className="py-3 text-sm underline underline-offset-4">
                  Lihat periode yang tersedia
                </Link>
              )}
            </div>
          </section>
          <section className="container-page section-space">
            <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
              <div>
                <h2 className="section-title">Temukan bidang pilihanmu.</h2>
                <p className="mt-3 text-slate-600">
                  Kenali program keahlian sebelum menentukan langkah.
                </p>
              </div>
              <Link
                to="/jurusan"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-800"
              >
                Lihat program keahlian
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="border-t border-slate-200">
              {catalog
                .data!.majors.filter((m) => m.is_active)
                .map((m, i) => (
                  <Link
                    to="/jurusan"
                    key={m.id}
                    className="group grid grid-cols-[32px_1fr_24px] items-center gap-3 border-b border-slate-200 py-6 sm:grid-cols-[60px_90px_1fr_24px] sm:gap-6"
                  >
                    <span className="text-sm tabular-nums text-slate-500">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="hidden text-sm font-semibold text-primary-700 sm:block">
                      {m.code}
                    </span>
                    <h3 className="text-lg font-medium text-primary-950 sm:text-xl">{m.name}</h3>
                    <ArrowRight className="h-5 w-5 text-slate-500 transition-transform group-hover:translate-x-1" />
                  </Link>
                ))}
            </div>
          </section>
          <section className="border-y border-slate-200 bg-slate-50">
            <div className="container-page section-space grid gap-9 md:grid-cols-[1fr_1.3fr] md:gap-20">
              <div>
                <h2 className="section-title">
                  Siapkan berkasmu.
                  <br />
                  Lanjutkan dengan tenang.
                </h2>
                <p className="mt-5 max-w-sm leading-7 text-slate-600">
                  Lengkapi biodata dan siapkan dokumen sebelum mengirim pendaftaran.
                </p>
                <Link
                  to="/persyaratan"
                  className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-800"
                >
                  Lihat semua persyaratan
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="divide-y divide-slate-200">
                {catalog
                  .data!.document_types.filter((t) => t.is_active)
                  .map((t) => (
                    <div key={t.id} className="flex gap-4 py-5 first:pt-0">
                      <Check className="mt-1 h-5 w-5 shrink-0 text-primary-700" />
                      <div>
                        <h3 className="text-base font-semibold">
                          {t.name}
                          <span className="ml-2 text-xs font-normal text-slate-600">
                            {t.is_required ? 'Wajib' : 'Opsional'}
                          </span>
                        </h3>
                        <p className="mt-2 text-sm text-slate-600">
                          {t.allowed_mime_types
                            .map((m) => (m.split('/')[1] ?? m).toUpperCase())
                            .join(' / ')}{' '}
                          · Maks. {formatBytes(t.max_size_bytes)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </section>
        </>
      )}
      <section className="container-page section-space grid gap-10 md:grid-cols-[1fr_1.3fr] md:gap-20">
        <div>
          <h2 className="section-title">
            Satu alur yang jelas.
            <br />
            Dari awal hingga hasil.
          </h2>
          <p className="mt-5 max-w-sm leading-7 text-slate-600">
            Lanjutkan setiap tahap melalui portal dan ikuti perkembangan pendaftaranmu.
          </p>
        </div>
        <ol className="space-y-6">
          {ADMISSION_STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300 text-sm font-semibold text-primary-800">
                {i + 1}
              </span>
              <div className="border-b border-slate-200 pb-5">
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">{s.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="border-t border-slate-200">
        <div className="container-page section-space grid gap-8 md:grid-cols-[1fr_1.3fr] md:gap-20">
          <div>
            <h2 className="section-title">Ada pertanyaan?</h2>
            <Link
              to="/faq"
              className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-800"
            >
              Buka pusat bantuan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <FaqList limit={3} />
        </div>
      </section>
    </div>
  );
}
