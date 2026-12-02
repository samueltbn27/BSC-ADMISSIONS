import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthFrame } from '@/components/shared/auth-frame';
const schema = z
  .object({
    email: z.string().trim().toLowerCase().email('Masukkan alamat email yang valid'),
    password: z.string().min(8, 'Gunakan minimal 8 karakter').max(128),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Konfirmasi kata sandi belum sama',
    path: ['confirmPassword'],
  });
type Values = z.infer<typeof schema>;
export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), mode: 'onBlur' });
  return (
    <AuthFrame>
      <h1 className="text-3xl font-semibold">Buat akun calon siswa</h1>
      <p className="mb-7 mt-3 text-sm leading-6 text-slate-600">
        Gunakan email yang dapat Anda akses untuk masuk ke portal.
      </p>
      <form
        noValidate
        onSubmit={handleSubmit((v) =>
          registerUser.mutate(
            { email: v.email, password: v.password },
            { onSuccess: () => navigate('/login?registered=1') }
          )
        )}
        className="space-y-5"
      >
        {(
          [
            { name: 'email', label: 'Email', type: 'email', auto: 'email' },
            { name: 'password', label: 'Kata sandi', type: 'password', auto: 'new-password' },
            {
              name: 'confirmPassword',
              label: 'Konfirmasi kata sandi',
              type: 'password',
              auto: 'new-password',
            },
          ] as const
        ).map((f) => (
          <div key={f.name}>
            <Label htmlFor={f.name}>{f.label}</Label>
            <Input
              id={f.name}
              type={f.type}
              maxLength={f.name === 'email' ? 254 : 128}
              autoComplete={f.auto}
              aria-invalid={!!errors[f.name]}
              aria-describedby={
                errors[f.name]
                  ? f.name + '-error'
                  : f.name === 'password'
                    ? 'password-help'
                    : undefined
              }
              {...register(f.name)}
            />
            {f.name === 'password' && (
              <p id="password-help" className="mt-1 text-xs text-slate-600">
                Minimal 8 karakter. Gunakan kata sandi yang unik.
              </p>
            )}
            {errors[f.name] && (
              <p id={f.name + '-error'} className="field-error">
                {errors[f.name]?.message}
              </p>
            )}
          </div>
        ))}
        {registerUser.isError && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {registerUser.error.message}
          </p>
        )}
        <Button type="submit" className="w-full" loading={registerUser.isPending}>
          Buat akun
        </Button>
      </form>
      <p className="mt-7 text-center text-sm text-slate-600">
        Sudah punya akun?{' '}
        <Link to="/login" className="font-semibold text-primary-700 underline underline-offset-4">
          Masuk ke portal
        </Link>
      </p>
    </AuthFrame>
  );
}
