import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApplicationId } from '@/hooks/useApplicationId';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Download, Upload } from 'lucide-react';
import { api } from '@/lib/api';
import { formatBytes, formatDate } from '@/lib/utils';
import type { ApplicationDetail, Catalog } from '@/types';
import { Button, buttonStyles } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState, ErrorState, LoadingState, PageHeader } from '@/components/shared/states';
import { DocStatusBadge, StatusBadge } from '@/components/shared/status-badge';

export default function SiswaDokumen() {
  const { appId, loading, error } = useApplicationId();
  const queryClient = useQueryClient();
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});
  const [uploadingType, setUploadingType] = useState<number | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const application = useQuery({
    queryKey: ['applications', appId],
    queryFn: () => api.get<ApplicationDetail>(`/pendaftaran/${appId}`),
    enabled: Boolean(appId),
  });

  const catalog = useQuery({
    queryKey: ['catalog'],
    queryFn: () => api.get<Catalog>('/catalog'),
  });

  const upload = useMutation({
    mutationFn: ({
      applicationId,
      documentTypeId,
      file,
    }: {
      applicationId: string;
      documentTypeId: number;
      file: File;
    }) => {
      const form = new FormData();
      form.append('applicationId', applicationId);
      form.append('documentTypeId', String(documentTypeId));
      form.append('file', file);
      return api.upload<{ id: string }>('/dokumen', form);
    },
    onSuccess: () => {
      setFileError(null);
      toast.success('Dokumen diunggah');
      queryClient.invalidateQueries({ queryKey: ['applications', appId] });
    },
    onError: (err) => {
      setFileError(err.message);
      toast.error(err.message);
    },
  });

  if (loading) return <LoadingState />;
  if (error) return <ErrorState />;
  if (!appId) {
    return (
      <div>
        <PageHeader title="Dokumen" description="Pilih pendaftaran untuk mengelola dokumen." />
        <EmptyState
          message="Buat draft dari menu Pendaftaran terlebih dahulu."
          action={
            <Link to="/siswa/pendaftaran" className={buttonStyles('primary', 'md', '')}>
              {' '}
              Buat Pendaftaran{' '}
            </Link>
          }
        />
      </div>
    );
  }

  if (application.isLoading || catalog.isLoading) return <LoadingState />;
  if (application.isError || catalog.isError)
    return (
      <ErrorState
        onRetry={() => {
          application.refetch();
          catalog.refetch();
        }}
      />
    );

  const detail = application.data!;
  const editable =
    detail.application.status === 'draft' || detail.application.status === 'correction_requested';
  const types = catalog.data!.document_types.filter((t) => t.is_active);

  const handleFile = (typeId: number) => {
    const input = fileRefs.current[typeId];
    const file = input?.files?.[0];
    if (!file) return;
    const type = types.find((t) => t.id === typeId)!;
    if (!type.allowed_mime_types.includes(file.type) || file.size > type.max_size_bytes) {
      const message = `Format atau ukuran berkas belum sesuai. Maksimal ${formatBytes(type.max_size_bytes)}; lihat format yang diizinkan di bawah nama dokumen.`;
      setFileError(message);
      toast.error(message);
      if (input) input.value = '';
      return;
    }
    setUploadingType(typeId);
    setFileError(null);
    upload.mutate(
      { applicationId: appId!, documentTypeId: typeId, file },
      {
        onSettled: () => {
          setUploadingType(null);
          if (input) input.value = '';
        },
      }
    );
  };

  return (
    <div>
      <PageHeader
        title="Dokumen"
        description={`Pendaftaran ${detail.application.registration_number}`}
        action={<StatusBadge status={detail.application.status} />}
      />

      {!editable && (
        <p className="mb-4 text-sm text-slate-500">Dokumen tidak dapat diubah pada status ini.</p>
      )}

      <p className="mb-5 text-sm text-slate-600">
        {detail.documents.length} dari {types.length} jenis dokumen telah diunggah. Lengkapi dokumen
        bertanda Wajib sebelum mengirim pendaftaran.
      </p>
      {fileError && (
        <p role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-800">
          {fileError}
        </p>
      )}
      <div className="space-y-4">
        {types.map((type) => {
          const doc = detail.documents.find((d) => d.document_type_id === type.id);
          return (
            <Card key={type.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-medium text-slate-900">{type.name}</h3>
                    {doc ? (
                      <DocStatusBadge status={doc.verification_status} />
                    ) : (
                      <span className="text-xs text-slate-500">Belum diunggah</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {type.is_required ? 'Wajib' : 'Opsional'} ·{' '}
                    {type.allowed_mime_types
                      .map((m) => (m.split('/')[1] ?? m).toUpperCase())
                      .join(' / ')}{' '}
                    · maks. {formatBytes(type.max_size_bytes)}
                  </p>
                  {doc && (
                    <p className="mt-1 text-xs text-slate-500">
                      {formatBytes(doc.size_bytes)} · revisi {doc.revision} ·{' '}
                      {formatDate(doc.uploaded_at, true)}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {doc && (
                    <a
                      href={api.downloadUrl(`/dokumen/${doc.id}/download`)}
                      download
                      className={buttonStyles('outline', 'sm', '')}
                    >
                      {' '}
                      <Download className="h-4 w-4" /> Unduh{' '}
                    </a>
                  )}
                  {editable && (
                    <>
                      <input
                        ref={(el) => {
                          fileRefs.current[type.id] = el;
                        }}
                        aria-label={`Unggah ${type.name}`}
                        type="file"
                        accept={type.allowed_mime_types.join(',')}
                        className="hidden"
                        onChange={() => handleFile(type.id)}
                      />
                      <Button
                        size="sm"
                        disabled={upload.isPending}
                        onClick={() => fileRefs.current[type.id]?.click()}
                        loading={uploadingType === type.id}
                      >
                        <Upload className="h-4 w-4" /> {doc ? 'Ganti' : 'Unggah'}
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 flex gap-3">
        {editable && (
          <Link to={`/siswa/pendaftaran/${appId}`} className={buttonStyles('secondary', 'md', '')}>
            {' '}
            Kembali ke Pendaftaran{' '}
          </Link>
        )}
      </div>
    </div>
  );
}
