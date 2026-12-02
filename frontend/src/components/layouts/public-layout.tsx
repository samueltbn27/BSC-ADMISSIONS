import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { Button, buttonStyles } from '@/components/ui/button';
import { Brand, EnvironmentNotice } from '@/components/shared/brand';
import { Modal } from '@/components/shared/modal';

const NAV = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/jadwal', label: 'Informasi pendaftaran' },
  { to: '/alur-pendaftaran', label: 'Alur pendaftaran' },
  { to: '/faq', label: 'FAQ' },
];
export function PublicLayout() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const auth = ['/login', '/register'].includes(pathname);
  const actions = (
    <>
      {user ? (
        <Link to="/dashboard" className={buttonStyles()}>
          Buka portal
        </Link>
      ) : (
        <>
          <Link to="/login" className={buttonStyles('ghost')}>
            Masuk
          </Link>
          <Link to="/register" className={buttonStyles()}>
            Daftar
          </Link>
        </>
      )}
    </>
  );
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <a href="#main-content" className="skip-link">
        Lewati ke konten
      </a>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="container-page flex h-20 items-center justify-between gap-5">
          <Brand />
          {auth ? (
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-600"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke beranda
            </Link>
          ) : (
            <>
              <nav aria-label="Navigasi utama" className="hidden items-center gap-6 lg:flex">
                {NAV.map((i) => (
                  <NavLink
                    key={i.to}
                    to={i.to}
                    end={i.end}
                    className={({ isActive }) =>
                      cn(
                        'py-3 text-sm font-medium',
                        isActive
                          ? 'text-primary-900 underline decoration-primary-600 underline-offset-8'
                          : 'text-slate-600 hover:text-primary-900'
                      )
                    }
                  >
                    {i.label}
                  </NavLink>
                ))}
              </nav>
              <div className="hidden items-center gap-2 lg:flex">{actions}</div>
              <Button
                variant="ghost"
                className="lg:hidden"
                aria-label="Buka navigasi"
                aria-expanded={open}
                onClick={() => setOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
            </>
          )}
        </div>
      </header>
      <Modal open={open} onClose={() => setOpen(false)} title="Navigasi utama">
        <div className="mb-6 flex items-center justify-between">
          <Brand compact />
          <Button variant="ghost" onClick={() => setOpen(false)} aria-label="Tutup navigasi">
            <X className="h-5 w-5" />
          </Button>
        </div>
        <nav
          aria-label="Navigasi seluler"
          className="flex flex-col gap-2"
          onClick={() => setOpen(false)}
        >
          {NAV.map((i) => (
            <Link key={i.to} to={i.to} className="rounded-lg px-3 py-3 text-primary-900">
              {i.label}
            </Link>
          ))}
          <div className="mt-4 flex gap-3 border-t border-slate-200 pt-5">{actions}</div>
        </nav>
      </Modal>
      <main id="main-content" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>
      {auth ? (
        <footer className="container-page text-center">
          <EnvironmentNotice />
        </footer>
      ) : (
        <footer className="bg-primary-950 text-white">
          <div className="container-page py-12">
            <div className="grid gap-9 md:grid-cols-[2fr_1fr_1fr]">
              <div>
                <p className="text-xl font-semibold">BSC Admissions</p>
                <p className="mt-3 text-sm text-slate-300">
                  Sistem Penerimaan Murid Baru
                  <br />
                  SMK Bina Sarana Cendekia
                </p>
              </div>
              <nav
                aria-label="Informasi penerimaan"
                className="flex flex-col gap-3 text-sm text-slate-200"
              >
                <Link to="/profil-sekolah">Informasi penerimaan</Link>
                <Link to="/jurusan">Program keahlian</Link>
                <Link to="/jadwal">Periode pendaftaran</Link>
              </nav>
              <nav aria-label="Bantuan" className="flex flex-col gap-3 text-sm text-slate-200">
                <Link to="/persyaratan">Persyaratan</Link>
                <Link to="/pengumuman">Pengumuman</Link>
                <Link to="/faq">Pusat bantuan</Link>
              </nav>
            </div>
            <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-xs text-slate-300">
              <span>© {new Date().getFullYear()} BSC Admissions</span>
              <div className="[&_p]:text-slate-300">
                <EnvironmentNotice />
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
