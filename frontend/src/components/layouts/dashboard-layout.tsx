import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  FilePlus2,
  FolderOpen,
  ListChecks,
  Award,
  Settings,
  Users,
  ClipboardCheck,
  ChartNoAxesColumn,
  BookOpen,
  CalendarDays,
  Megaphone,
  ScrollText,
  ExternalLink,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Modal } from '@/components/shared/modal';
import { Brand, EnvironmentNotice } from '@/components/shared/brand';
import type { Role } from '@/types';
interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}
const NAV: Record<Role, NavItem[]> = {
  applicant: [
    { to: '/siswa/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
    { to: '/siswa/biodata', label: 'Biodata diri', icon: User },
    { to: '/siswa/pendaftaran', label: 'Pendaftaran', icon: FilePlus2 },
    { to: '/siswa/dokumen', label: 'Dokumen', icon: FolderOpen },
    { to: '/siswa/status', label: 'Status pendaftaran', icon: ListChecks },
    { to: '/siswa/hasil', label: 'Hasil seleksi', icon: Award },
    { to: '/siswa/profil', label: 'Pengaturan akun', icon: Settings },
  ],
  committee: [
    { to: '/panitia/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
    { to: '/panitia/pendaftaran', label: 'Pendaftaran', icon: Users },
    { to: '/panitia/verifikasi', label: 'Verifikasi dokumen', icon: ClipboardCheck },
    { to: '/panitia/laporan', label: 'Laporan', icon: ChartNoAxesColumn },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
    { to: '/admin/pendaftaran', label: 'Pendaftaran', icon: Users },
    { to: '/admin/jurusan', label: 'Program keahlian', icon: BookOpen },
    { to: '/admin/periode', label: 'Periode', icon: CalendarDays },
    { to: '/admin/petugas', label: 'Petugas penerimaan', icon: User },
    { to: '/admin/hasil-seleksi', label: 'Hasil seleksi', icon: Award },
    { to: '/admin/pengumuman', label: 'Pengumuman', icon: Megaphone },
    { to: '/admin/audit-log', label: 'Jejak aktivitas', icon: ScrollText },
  ],
};
export function DashboardLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  if (!user) return null;
  const items = NAV[user.role];
  const roleLabel =
    user.role === 'applicant'
      ? 'Portal siswa'
      : user.role === 'committee'
        ? 'Ruang panitia'
        : 'Administrasi';
  const current =
    items.find((i) => location.pathname.startsWith(i.to))?.label ?? 'Detail pendaftaran';
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 px-5">
        <Brand compact />
        <Button
          variant="ghost"
          className="lg:hidden"
          aria-label="Tutup navigasi"
          onClick={() => setMenuOpen(false)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      <p className="px-6 pb-3 pt-7 text-xs font-semibold uppercase tracking-wider text-slate-500">
        {roleLabel}
      </p>
      <nav aria-label={roleLabel} className="flex-1 space-y-1 overflow-y-auto px-3">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex min-h-11 items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-50 text-primary-800'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-primary-900'
              )
            }
          >
            <item.icon className="h-[19px] w-[19px] shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="m-3 border-t border-slate-200 pt-4">
        <div className="mb-3 flex min-w-0 items-center gap-3 px-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-primary-900">
            {user.email.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium" title={user.email}>
              {user.email}
            </p>
            <p className="text-xs text-slate-600">{roleLabel}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={() => {
            setMenuOpen(false);
            setConfirmLogout(true);
          }}
        >
          <LogOut className="h-4 w-4" />
          Keluar dari akun
        </Button>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen">
      <a href="#main-content" className="skip-link">
        Lewati ke konten
      </a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-slate-200 bg-white lg:block">
        {sidebar}
      </aside>
      <Modal
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title="Navigasi portal"
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-dvh w-[min(320px,90vw)] max-w-none rounded-none p-0"
      >
        {sidebar}
      </Modal>
      <div className="flex min-h-screen min-w-0 flex-col lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-20 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              className="px-2 lg:hidden"
              aria-label="Buka navigasi"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <nav aria-label="Jejak navigasi" className="truncate text-sm">
              <span className="hidden text-slate-500 sm:inline">
                {roleLabel}
                <span className="px-3">/</span>
              </span>
              <span className="font-medium text-primary-900">{current}</span>
            </nav>
          </div>
          <Link
            to="/"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-medium text-slate-600"
          >
            <ExternalLink className="h-4 w-4" />
            <span className="hidden sm:inline">Lihat situs</span>
          </Link>
        </header>
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1280px] flex-1 p-5 sm:p-8 lg:p-10"
        >
          <Outlet />
        </main>
        <footer className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <EnvironmentNotice />
        </footer>
      </div>
      <ConfirmDialog
        open={confirmLogout}
        title="Keluar dari akun?"
        description="Sesi portal akan diakhiri dan Anda kembali ke beranda."
        confirmLabel="Keluar"
        loading={logout.isPending}
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() =>
          logout.mutate(undefined, {
            onSuccess: (data) => {
              window.location.href = data.redirect ?? '/';
            },
          })
        }
      />
    </div>
  );
}
