import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { Button, buttonStyles } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthFrame } from '@/components/shared/auth-frame';
import { api } from '@/lib/api';
const schema = z.object({
  email: z.string().email('Masukkan alamat email yang valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
});
type FormValues = z.infer<typeof schema>;
export default function Login() {
  const { login } = useAuth();
  const sso = useQuery({
    queryKey: ['oidc-config'],
    queryFn: () => api.get<{ enabled: boolean }>('/auth/oidc/config'),
  });
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [visible, setVisible] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), mode: 'onBlur' });
  const onSubmit = handleSubmit((values) =>
    login.mutate(values, {
      onSuccess: (data) => {
        toast.success('Berhasil masuk');
        navigate(
          data.user.role === 'applicant'
            ? '/siswa/dashboard'
            : data.user.role === 'committee'
              ? '/panitia/dashboard'
              : '/admin/dashboard'
        );
      },
    })
  );
  return (
    <AuthFrame>
      <h1 className="text-3xl font-semibold">Masuk ke portal</h1>
      <p className="mb-7 mt-3 text-sm leading-6 text-slate-600">
        Lanjutkan pendaftaran atau kelola penerimaan siswa.
      </p>
      {params.get('reason') === 'expired' && (
        <p role="status" className="mb-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Sesi Anda telah berakhir. Silakan masuk kembali.
        </p>
      )}
      {params.get('registered') === '1' && (
        <p role="status" className="mb-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
          Akun berhasil dibuat. Silakan masuk.
        </p>
      )}
      {sso.isLoading ? (
        <p role="status" className="mb-5 text-sm text-slate-600">
          Memeriksa opsi masuk…
        </p>
      ) : sso.data?.enabled ? (
        <>
          <a href="/api/v1/auth/oidc/login" className={buttonStyles('outline', 'md', 'w-full')}>
            Masuk dengan SSO Sekolah
            <ArrowRight className="h-4 w-4" />
          </a>
          <div className="my-6 flex items-center gap-3 text-xs text-slate-500">
            <span className="h-px flex-1 bg-slate-200" />
            atau dengan email
            <span className="h-px flex-1 bg-slate-200" />
          </div>
        </>
      ) : sso.isError ? (
        <p className="mb-5 text-sm text-slate-600">
          Opsi SSO belum dapat dimuat. Anda tetap dapat masuk dengan email.
        </p>
      ) : null}
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            placeholder="nama@email.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
          {errors.email && (
            <p id="email-error" className="field-error">
              {errors.email.message}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="password">Kata sandi</Label>
          <div className="relative">
            <Input
              id="password"
              type={visible ? 'text' : 'password'}
              maxLength={128}
              autoComplete="current-password"
              className="pr-12"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'password-error' : undefined}
              {...register('password')}
            />
            <button
              type="button"
              aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              aria-pressed={visible}
              onClick={() => setVisible(!visible)}
              className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-slate-600"
            >
              {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p id="password-error" className="field-error">
              {errors.password.message}
            </p>
          )}
        </div>
        {login.isError && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {login.error.message}
          </p>
        )}
        <Button type="submit" className="w-full" loading={login.isPending}>
          Masuk
        </Button>
      </form>
      <p className="mt-7 text-center text-sm text-slate-600">
        Belum punya akun?{' '}
        <Link
          to="/register"
          className="font-semibold text-primary-700 underline underline-offset-4"
        >
          Daftar sebagai calon siswa
        </Link>
      </p>
    </AuthFrame>
  );
}
