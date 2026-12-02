import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { AuditLogRow } from '@/types';
import { EmptyState, ErrorState, PageHeader, LoadingState } from '@/components/shared/states';
import { Pagination } from '@/components/shared/pagination';
interface SecurityEvent {
  id: string;
  occurred_at: string;
  actor_id: string | null;
  actor_role: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  result: 'success' | 'failure' | 'denied';
  correlation_id: string;
}
const ROLE: Record<string, string> = { applicant: 'Siswa', committee: 'Panitia', admin: 'Admin' };
const RESULT = { success: 'Berhasil', failure: 'Gagal', denied: 'Ditolak' };
const RESULT_CLASS = {
  success: 'bg-emerald-50 text-emerald-800',
  failure: 'bg-red-50 text-red-800',
  denied: 'bg-amber-50 text-amber-900',
};
export default function AdminAuditLog() {
  const [page, setPage] = useState(1);
  const [businessPage, setBusinessPage] = useState(1);
  const pageSize = 20;
  const events = useQuery({
    queryKey: ['security-events', page],
    queryFn: () =>
      api.get<{ logs: SecurityEvent[]; total: number }>(
        '/admin/security-events?limit=20&offset=' + (page - 1) * 20
      ),
  });
  const logs = useQuery({
    queryKey: ['admin', 'audit-log', businessPage],
    queryFn: () =>
      api.get<{ logs: AuditLogRow[]; total: number }>(
        '/admin/audit-log?limit=20&offset=' + (businessPage - 1) * 20
      ),
  });
  return (
    <div>
      <PageHeader
        title="Jejak aktivitas"
        description="Telusuri aktivitas akses dan perubahan data dalam sistem."
      />
      <section className="panel">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-lg font-semibold">Aktivitas keamanan</h2>
          <p className="mt-1 text-sm text-slate-600">
            Terbaru terlebih dahulu. ID korelasi menghubungkan aktivitas pada permintaan yang sama.
          </p>
        </div>
        {events.isLoading ? (
          <LoadingState />
        ) : events.isError ? (
          <ErrorState onRetry={() => events.refetch()} />
        ) : !events.data!.logs.length ? (
          <EmptyState message="Belum ada aktivitas keamanan." />
        ) : (
          <>
            <div
              className="table-region"
              tabIndex={0}
              role="region"
              aria-label="Aktivitas keamanan"
            >
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    {[
                      'Waktu',
                      'Aktor / peran',
                      'Aktivitas',
                      'Sumber daya',
                      'Hasil',
                      'ID korelasi',
                    ].map((t) => (
                      <th key={t} className="px-5 py-3 font-medium text-slate-600">
                        {t}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {events.data!.logs.map((e) => (
                    <tr key={e.id} className="border-t border-slate-100">
                      <td className="min-w-[165px] px-5 py-4 text-xs text-slate-600">
                        {formatDate(e.occurred_at, true)}
                      </td>
                      <td className="px-5 py-4">
                        <p>{ROLE[e.actor_role ?? ''] ?? 'Tamu'}</p>
                        <span
                          className="block max-w-[120px] truncate font-mono text-xs text-slate-500"
                          title={e.actor_id ?? undefined}
                        >
                          {e.actor_id ?? 'Tanpa akun'}
                        </span>
                      </td>
                      <td className="max-w-[240px] break-words px-5 py-4 text-xs font-medium">
                        {e.action}
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <p>{e.resource_type}</p>
                        <span
                          className="block max-w-[110px] truncate font-mono text-slate-500"
                          title={e.resource_id ?? undefined}
                        >
                          {e.resource_id ?? '—'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={
                            'inline-block rounded-full px-2.5 py-1 text-xs font-medium ' +
                            RESULT_CLASS[e.result]
                          }
                        >
                          {RESULT[e.result]}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <code
                          className="block max-w-[110px] truncate text-xs text-slate-600"
                          title={e.correlation_id}
                        >
                          {e.correlation_id}
                        </code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-200 p-5">
              <p className="mb-2 text-xs text-slate-600">{events.data!.total} aktivitas tercatat</p>
              <Pagination
                page={page}
                pageSize={pageSize}
                total={events.data!.total}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </section>
      <section className="panel mt-7">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-lg font-semibold">Perubahan data penerimaan</h2>
        </div>
        {logs.isLoading ? (
          <LoadingState />
        ) : logs.isError ? (
          <ErrorState onRetry={() => logs.refetch()} />
        ) : !logs.data!.logs.length ? (
          <EmptyState message="Belum ada perubahan data." />
        ) : (
          <>
            <div className="table-region" tabIndex={0} role="region" aria-label="Perubahan data">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    {['Waktu', 'Aktivitas', 'Entitas', 'ID target', 'Aktor'].map((t) => (
                      <th key={t} className="px-5 py-3 font-medium text-slate-600">
                        {t}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.data!.logs.map((l, i) => (
                    <tr key={i} className="border-t border-slate-100">
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {formatDate(l.occurred_at, true)}
                      </td>
                      <td className="px-5 py-4 text-xs font-medium">
                        {l.action.replaceAll('_', ' ')}
                      </td>
                      <td className="px-5 py-4 text-sm">{l.entity_type}</td>
                      <td className="px-5 py-4">
                        <code className="block max-w-[110px] truncate text-xs" title={l.entity_id}>
                          {l.entity_id}
                        </code>
                      </td>
                      <td className="px-5 py-4">
                        <code className="block max-w-[110px] truncate text-xs" title={l.actor_id}>
                          {l.actor_id}
                        </code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-200 p-5">
              <Pagination
                page={businessPage}
                pageSize={pageSize}
                total={logs.data!.total}
                onPageChange={setBusinessPage}
              />
            </div>
          </>
        )}
      </section>
    </div>
  );
}
