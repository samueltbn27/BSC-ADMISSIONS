import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import type { Profile, ApplicationSummary } from '@/types';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorState, LoadingState, PageHeader } from '@/components/shared/states';
const emptyToNull = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v);
const schema = z.object({
  fullName: z.string().trim().min(1, 'Nama lengkap wajib diisi').max(150, 'Maksimal 150 karakter'),
  birthplace: z.preprocess(
    emptyToNull,
    z.string().trim().max(100, 'Maksimal 100 karakter').nullable()
  ),
  birthDate: z.preprocess(emptyToNull, z.string().nullable()),
  gender: z.preprocess(emptyToNull, z.enum(['L', 'P']).nullable()),
  address: z.preprocess(
    emptyToNull,
    z.string().trim().max(1000, 'Maksimal 1.000 karakter').nullable()
  ),
  phone: z.preprocess(
    emptyToNull,
    z
      .string()
      .regex(/^\+[1-9][0-9]{7,14}$/, 'Awali dengan kode negara, misalnya +6281234567890')
      .nullable()
  ),
});
type FormInput = z.input<typeof schema>;
type Values = z.output<typeof schema>;
export default function SiswaBiodata() {
  const qc = useQueryClient();
  const profile = useQuery({
    queryKey: ['profile'],
    queryFn: () => api.get<{ profile: Profile | null }>('/siswa/profil'),
  });
  const applications = useQuery({
    queryKey: ['applications', 'me'],
    queryFn: () => api.get<{ applications: ApplicationSummary[] }>('/pendaftaran/me'),
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormInput, unknown, Values>({ resolver: zodResolver(schema), mode: 'onBlur' });
  useEffect(() => {
    const p = profile.data?.profile;
    if (p)
      reset({
        fullName: p.full_name ?? '',
        birthplace: p.birthplace ?? '',
        birthDate: p.birth_date ?? '',
        gender: p.gender ?? '',
        address: p.address ?? '',
        phone: p.phone ?? '',
      });
  }, [profile.data, reset]);
  const save = useMutation({
    mutationFn: (v: Values) => api.put('/siswa/profil', v),
    onSuccess: () => {
      toast.success('Biodata berhasil disimpan');
      qc.invalidateQueries({ queryKey: ['profile'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
  if (profile.isLoading || applications.isLoading) return <LoadingState />;
  if (profile.isError || applications.isError)
    return (
      <ErrorState
        onRetry={() => {
          profile.refetch();
          applications.refetch();
        }}
      />
    );
  const locked = applications.data!.applications.some(
    (a) => !['draft', 'correction_requested', 'withdrawn', 'completed'].includes(a.status)
  );
  const error = (name: keyof Values) =>
    errors[name] ? (
      <p id={name + '-error'} className="field-error">
        {String(errors[name]?.message)}
      </p>
    ) : null;
  const a11y = (name: keyof Values) => ({
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? name + '-error' : undefined,
  });
  return (
    <div>
      <PageHeader
        title="Biodata diri"
        description="Simpan data secara bertahap. Lengkapi semua bagian sebelum mengirim pendaftaran."
      />
      {locked && (
        <p
          role="status"
          className="mb-5 max-w-3xl rounded-lg border border-primary-100 bg-primary-50 p-4 text-sm text-primary-900"
        >
          Biodata dikunci selama pendaftaran diproses. Perubahan tersedia kembali jika panitia
          meminta perbaikan.
        </p>
      )}
      <form
        noValidate
        onSubmit={handleSubmit((v) => save.mutate(v))}
        className="panel max-w-3xl p-6 sm:p-8"
      >
        <fieldset disabled={locked} className="form-section">
          <legend className="form-legend">Identitas calon siswa</legend>
          <p className="form-help">
            Nama wajib diisi untuk menyimpan. Seluruh data identitas diperlukan saat pendaftaran
            dikirim.
          </p>
          <div className="space-y-5">
            <div>
              <Label htmlFor="fullName">
                Nama lengkap <span aria-hidden="true">*</span>
              </Label>
              <Input
                id="fullName"
                autoComplete="name"
                maxLength={150}
                aria-required="true"
                {...a11y('fullName')}
                {...register('fullName')}
              />
              {error('fullName')}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="birthplace">Tempat lahir</Label>
                <Input
                  id="birthplace"
                  maxLength={100}
                  {...a11y('birthplace')}
                  {...register('birthplace')}
                />
                {error('birthplace')}
              </div>
              <div>
                <Label htmlFor="birthDate">Tanggal lahir</Label>
                <Input
                  id="birthDate"
                  type="date"
                  {...a11y('birthDate')}
                  {...register('birthDate')}
                />
                {error('birthDate')}
              </div>
            </div>
            <div className="max-w-sm">
              <Label htmlFor="gender">Jenis kelamin</Label>
              <Select id="gender" {...a11y('gender')} {...register('gender')}>
                <option value="">Pilih jenis kelamin</option>
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </Select>
              {error('gender')}
            </div>
          </div>
        </fieldset>
        <fieldset disabled={locked} className="form-section">
          <legend className="form-legend">Alamat dan kontak</legend>
          <p className="form-help">Pastikan informasi yang dimasukkan dapat dibaca dengan jelas.</p>
          <div className="space-y-5">
            <div>
              <Label htmlFor="address">Alamat lengkap</Label>
              <Textarea
                id="address"
                autoComplete="street-address"
                maxLength={1000}
                {...a11y('address')}
                {...register('address')}
              />
              {error('address')}
            </div>
            <div className="max-w-sm">
              <Label htmlFor="phone">Nomor telepon</Label>
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+6281234567890"
                maxLength={16}
                {...a11y('phone')}
                aria-describedby={errors.phone ? 'phone-error' : 'phone-help'}
                {...register('phone')}
              />
              <p id="phone-help" className="mt-2 text-xs text-slate-600">
                Gunakan kode negara +62 untuk nomor Indonesia.
              </p>
              {error('phone')}
            </div>
          </div>
        </fieldset>
        {save.isError && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {save.error.message}
          </p>
        )}
        {save.isSuccess && (
          <p role="status" className="mb-4 text-sm text-emerald-800">
            Biodata berhasil disimpan.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
          <p className="text-xs text-slate-600">Perubahan disimpan saat tombol ditekan.</p>
          <Button type="submit" disabled={locked} loading={save.isPending}>
            Simpan biodata
          </Button>
        </div>
      </form>
    </div>
  );
}
