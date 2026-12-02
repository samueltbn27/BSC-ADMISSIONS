export const ADMISSION_STEPS = [
  { title: 'Masuk ke portal', description: 'Buat akun calon siswa, lalu masuk untuk memulai.' },
  {
    title: 'Lengkapi profil',
    description: 'Isi identitas dan kontak yang diperlukan untuk pendaftaran.',
  },
  {
    title: 'Pilih program keahlian',
    description: 'Buat pendaftaran pada periode yang terbuka dan pilih jurusan.',
  },
  { title: 'Unggah dokumen', description: 'Lengkapi dokumen sesuai persyaratan yang tersedia.' },
  { title: 'Kirim pendaftaran', description: 'Periksa kembali data dan berkas sebelum mengirim.' },
  {
    title: 'Verifikasi panitia',
    description: 'Panitia memeriksa pendaftaran dan memberi catatan bila ada perbaikan.',
  },
  {
    title: 'Pantau status',
    description: 'Lihat perkembangan, catatan pemeriksaan dan hasil yang telah dipublikasikan.',
  },
];
export const FAQS = [
  {
    q: 'Bagaimana cara memulai pendaftaran?',
    a: 'Buat akun calon siswa, masuk ke portal, lengkapi biodata, lalu pilih periode dan program keahlian pada menu Pendaftaran.',
  },
  {
    q: 'Dokumen apa yang perlu disiapkan?',
    a: 'Daftar berkas wajib, format dan batas ukuran tersedia pada halaman Persyaratan. Persyaratan mengikuti konfigurasi periode di portal.',
  },
  {
    q: 'Apakah data masih bisa diperbaiki?',
    a: 'Biodata, jurusan dan dokumen dapat diperbarui saat pendaftaran berstatus Draft atau Perlu Perbaikan. Periksa kembali semuanya sebelum mengirim.',
  },
  {
    q: 'Apa yang dilakukan jika diminta perbaikan?',
    a: 'Buka Status pendaftaran untuk membaca catatan panitia. Perbaiki data atau unggah ulang berkas terkait, lalu kirim kembali pendaftaran.',
  },
  {
    q: 'Di mana saya melihat hasil seleksi?',
    a: 'Buka menu Hasil seleksi pada portal siswa. Hasil tersedia setelah dipublikasikan oleh administrator sesuai waktu pengumuman.',
  },
];
export function FaqList({ limit }: { limit?: number }) {
  return (
    <div>
      {FAQS.slice(0, limit).map((f) => (
        <details key={f.q} className="faq-row">
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
