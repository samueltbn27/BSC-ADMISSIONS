import { Link } from 'react-router-dom';
import { buttonStyles } from '@/components/ui/button';
export default function ProfilSekolah() {
  return (
    <div className="container-page section-space max-w-4xl">
      <h1 className="section-title">Informasi penerimaan</h1>
      <p className="mt-5 text-xl leading-8 text-slate-600">
        Portal penerimaan murid baru SMK Bina Sarana Cendekia.
      </p>
      <div className="my-10 border-y border-slate-200 py-8">
        <h2 className="text-2xl font-semibold">Pendaftaran dalam satu tempat.</h2>
        <p className="mt-4 max-w-2xl leading-8 text-slate-600">
          Buat akun, lengkapi biodata, pilih program keahlian, dan kirim dokumen melalui portal.
          Perkembangan pemeriksaan serta hasil yang sudah dipublikasikan dapat dilihat dari akun
          masing-masing.
        </p>
        <p className="mt-4 text-sm text-slate-600">
          Informasi institusi lebih lanjut belum tersedia di portal.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to="/jurusan" className={buttonStyles()}>
          Program keahlian
        </Link>
        <Link to="/jadwal" className={buttonStyles('outline')}>
          Periode pendaftaran
        </Link>
      </div>
    </div>
  );
}
