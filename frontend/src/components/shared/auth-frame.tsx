import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="container-page grid min-h-[calc(100vh-150px)] items-center gap-10 py-10 md:grid-cols-2 md:gap-20 md:py-16">
      <section className="hidden md:block">
        <h2 className="max-w-md text-5xl font-semibold leading-[1.12] tracking-tight text-primary-950">
          Satu akun.
          <br />
          Setiap langkah pendaftaran.
        </h2>
        <p className="mt-6 max-w-md leading-8 text-slate-600">
          Kelola pendaftaran dan ikuti perkembangannya melalui satu portal.
        </p>
        <ul className="mt-8 space-y-4 text-sm text-slate-600">
          {['Biodata dan pilihan jurusan', 'Dokumen pendaftaran', 'Status pemeriksaan'].map((t) => (
            <li key={t} className="flex items-center gap-3">
              <Check className="h-4 w-4 text-primary-700" />
              {t}
            </li>
          ))}
        </ul>
      </section>
      <div className="panel mx-auto w-full max-w-[460px] p-6 sm:p-9">{children}</div>
    </div>
  );
}
