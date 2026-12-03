import { lazy, Suspense, useEffect } from 'react';
import { LoadingState } from '@/components/shared/states';
import { Route, Routes, useLocation } from 'react-router-dom';
import { PublicLayout } from '@/components/layouts/public-layout';
import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { GuestRoute, HomeRedirect, ProtectedRoute, RoleRoute } from '@/routes/guards';

const Home = lazy(() => import('@/pages/public/home'));
const ProfilSekolah = lazy(() => import('@/pages/public/profil-sekolah'));
const Jurusan = lazy(() => import('@/pages/public/jurusan'));
const AlurPendaftaran = lazy(() => import('@/pages/public/alur-pendaftaran'));
const Jadwal = lazy(() => import('@/pages/public/jadwal'));
const Persyaratan = lazy(() => import('@/pages/public/persyaratan'));
const Pengumuman = lazy(() => import('@/pages/public/pengumuman'));
const Faq = lazy(() => import('@/pages/public/faq'));
const Login = lazy(() => import('@/pages/auth/login'));
const Register = lazy(() => import('@/pages/auth/register'));
const NotFound = lazy(() => import('@/pages/not-found'));
const BlueTeam = lazy(() => import('@/pages/blue-team'));

const SiswaDashboard = lazy(() => import('@/pages/siswa/dashboard'));
const SiswaBiodata = lazy(() => import('@/pages/siswa/biodata'));
const SiswaPendaftaran = lazy(() => import('@/pages/siswa/pendaftaran'));
const SiswaDokumen = lazy(() => import('@/pages/siswa/dokumen'));
const SiswaStatus = lazy(() => import('@/pages/siswa/status'));
const SiswaHasil = lazy(() => import('@/pages/siswa/hasil'));
const SiswaProfil = lazy(() => import('@/pages/siswa/profil'));

const PanitiaDashboard = lazy(() => import('@/pages/panitia/dashboard'));
const PanitiaPendaftaran = lazy(() => import('@/pages/panitia/pendaftaran'));
const PanitiaDetail = lazy(() => import('@/pages/panitia/detail'));
const PanitiaVerifikasi = lazy(() => import('@/pages/panitia/verifikasi'));
const PanitiaLaporan = lazy(() => import('@/pages/panitia/laporan'));

const AdminDashboard = lazy(() => import('@/pages/admin/dashboard'));
const AdminPendaftaran = lazy(() => import('@/pages/admin/pendaftaran'));
const AdminDetail = lazy(() => import('@/pages/admin/detail'));
const AdminJurusan = lazy(() => import('@/pages/admin/jurusan'));
const AdminPeriode = lazy(() => import('@/pages/admin/periode'));
const AdminPetugas = lazy(() => import('@/pages/admin/petugas'));
const AdminHasilSeleksi = lazy(() => import('@/pages/admin/hasil-seleksi'));
const AdminPengumuman = lazy(() => import('@/pages/admin/pengumuman'));
const AdminAuditLog = lazy(() => import('@/pages/admin/audit-log'));

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <Suspense fallback={<LoadingState label="Menyiapkan halaman…" />}>
      <Routes>
        <Route path="/blue-team" element={<BlueTeam />} />
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/profil-sekolah" element={<ProfilSekolah />} />
          <Route path="/jurusan" element={<Jurusan />} />
          <Route path="/alur-pendaftaran" element={<AlurPendaftaran />} />
          <Route path="/jadwal" element={<Jadwal />} />
          <Route path="/persyaratan" element={<Persyaratan />} />
          <Route path="/pengumuman" element={<Pengumuman />} />
          <Route path="/faq" element={<Faq />} />
          <Route
            path="/login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <Register />
              </GuestRoute>
            }
          />
          <Route path="/404" element={<NotFound />} />
        </Route>

        <Route path="/dashboard" element={<HomeRedirect />} />

        <Route
          path="/siswa"
          element={
            <ProtectedRoute>
              <RoleRoute roles={['applicant']}>
                <DashboardLayout />
              </RoleRoute>
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<SiswaDashboard />} />
          <Route path="biodata" element={<SiswaBiodata />} />
          <Route path="pendaftaran" element={<SiswaPendaftaran />} />
          <Route path="pendaftaran/:id" element={<SiswaPendaftaran />} />
          <Route path="dokumen" element={<SiswaDokumen />} />
          <Route path="status" element={<SiswaStatus />} />
          <Route path="hasil" element={<SiswaHasil />} />
          <Route path="profil" element={<SiswaProfil />} />
        </Route>

        <Route
          path="/panitia"
          element={
            <ProtectedRoute>
              <RoleRoute roles={['committee', 'admin']}>
                <DashboardLayout />
              </RoleRoute>
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<PanitiaDashboard />} />
          <Route path="pendaftaran" element={<PanitiaPendaftaran />} />
          <Route path="pendaftaran/:id" element={<PanitiaDetail />} />
          <Route path="verifikasi" element={<PanitiaVerifikasi />} />
          <Route path="laporan" element={<PanitiaLaporan />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <RoleRoute roles={['admin']}>
                <DashboardLayout />
              </RoleRoute>
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="pendaftaran" element={<AdminPendaftaran />} />
          <Route path="pendaftaran/:id" element={<AdminDetail />} />
          <Route path="jurusan" element={<AdminJurusan />} />
          <Route path="periode" element={<AdminPeriode />} />
          <Route path="petugas" element={<AdminPetugas />} />
          <Route path="hasil-seleksi" element={<AdminHasilSeleksi />} />
          <Route path="pengumuman" element={<AdminPengumuman />} />
          <Route path="audit-log" element={<AdminAuditLog />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
