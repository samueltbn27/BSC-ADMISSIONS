import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import type { Catalog } from '@/types';
import { buttonStyles } from '@/components/ui/button';
import { ErrorState, LoadingState } from '@/components/shared/states';

export default function Jurusan() {
  const catalog = useQuery({
    queryKey: ['catalog'],
    queryFn: () => api.get<Catalog>('/catalog'),
  });

  if (catalog.isLoading) return <LoadingState />;
  if (catalog.isError) return <ErrorState onRetry={() => catalog.refetch()} />;

  return (
    <div className="container-page section-space">
      <h1 className="section-title">Program keahlian</h1>
      <p className="mt-4 max-w-xl leading-7 text-slate-600">
        Kenali pilihan yang tersedia dan tentukan bidang yang ingin Anda pelajari.
      </p>
      <div className="mb-10 mt-10 border-t border-slate-200">
        {catalog
          .data!.majors.filter((m) => m.is_active)
          .map((m, i) => (
            <section
              key={m.id}
              className="grid gap-3 border-b border-slate-200 py-8 sm:grid-cols-[70px_1fr_110px] sm:gap-6"
            >
              <span className="text-sm text-slate-500">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h2 className="text-2xl font-semibold text-primary-950">{m.name}</h2>
                {m.description && <p className="mt-3 max-w-2xl text-slate-600">{m.description}</p>}
              </div>
              <span className="text-sm font-semibold text-primary-700">{m.code}</span>
            </section>
          ))}
      </div>
      <Link to="/register" className={buttonStyles()}>
        Mulai Pendaftaran
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
