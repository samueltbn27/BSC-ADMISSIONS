# Quickstart operator presentasi

URL aplikasi: **https://localhost:4443**. Provider: `https://localhost:8443/realms/bsc`. Semua data harus sintetis. Jangan reset database atau menerbitkan ulang key/sertifikat untuk menjalankan presentasi.

## Sebelum rekaman

1. Masuk workspace `/Users/hoesnicodes/Developer/BSCAdmission`; gunakan checkout yang memuat paket ini. Security/redesign dari `feature/professional-ui-ux` sudah merged melalui PR #3; paket presentasi dilanjutkan pada `codex/uts2-presentation-release`. Database, key, sertifikat, realm dan akun existing dipertahankan.
2. Periksa aplikasi dengan `curl --cacert .local/security/ca.pem https://localhost:4443/health`. Bila respons 200, jangan menjalankan server kedua. Pastikan Docker/OrbStack aktif untuk provider.
3. Hanya bila layanan belum berjalan: terminal A `python3 scripts/security_demo.py idp`; terminal B `python3 scripts/security_demo.py start`. Launcher memakai konfigurasi private existing. Perintah setup/reset tidak diperlukan. Jika build hilang, jalankan `npm --prefix backend run build` dan `npm --prefix frontend run build` terlebih dahulu; instalasi mesin baru mengikuti master guide security.

   Setelah reboot, cluster PostgreSQL lokal mungkin ikut berhenti. Sebagai pengganti terminal B, gunakan `NODE_EXTRA_CA_CERTS="$PWD/.local/security/ca.pem" python3 scripts/demo.py start` dari root workspace. Jalur `start` memverifikasi marker dan menyalakan cluster existing tanpa migrate/seed/reset, lalu menjalankan backend dengan `.env` HTTPS existing. Prefix CA diperlukan agar backend tetap memverifikasi sertifikat provider. Jangan gunakan `setup` atau `reset` untuk memulihkan layanan.
4. Buka `.local/demo/accounts.json` melalui editor privat **di luar rekaman**. File 0600 memuat akun sintetis untuk applicant, committee dan admin beserta password acak. Jangan `cat` file itu dalam terminal yang direkam; jangan masukkan ke slide, chat, screenshot atau PR. Gunakan password manager/autofill privat bila tersedia.
5. Buka aplikasi dan provider. Untuk browser manual, percayai hanya CA lokal `.local/security/ca.pem` sesuai panduan institusi; jangan impor private key atau menonaktifkan validasi TLS. Perintah CLI menggunakan CA eksplisit.
6. Siapkan PDF/PNG dummy dari `.local/demo/fixtures/`, [panduan empat elemen](UTS2_FINAL_PRESENTATION_GUIDE.md), diagram, [indeks screenshot](SCREENSHOT_INDEX.md), PR #3 dan Actions. Tutup notifikasi/tab pribadi. Password dan query callback OIDC tidak boleh direkam.

## Urutan demo 10–12 menit

| Waktu usulan | Role / tindakan | Hasil yang ditunjukkan |
|---|---|---|
| 0:00–1:00 | Anonim: landing, lalu diagram DFD dan STRIDE | Aktor/aset/batas trust; satu threat → kontrol → test → residual |
| 1:00–2:30 | Siswa fixture: Masuk → Masuk dengan SSO Sekolah → Keycloak | Provider nyata dan role siswa; penukaran code di backend, bukan token di React |
| 2:30–4:30 | Siswa: Biodata diri → Pendaftaran → dokumen → Kirim | Data tersimpan, upload privat, status berubah; gunakan draft sintetis yang belum dikirim |
| 4:30–5:30 | Siswa: API admin ditolak; bandingkan draft vs submitted dan unit/integrasi owner/state | RBAC 403 serta ABAC owner/lifecycle; frontend lock dijelaskan bersama bukti backend |
| 5:30–7:00 | Logout aplikasi dan konfirmasi provider → SSO panitia → Mulai Periksa → setujui dokumen → verifikasi | Transisi bisnis yang diizinkan; status siswa berikutnya terverifikasi |
| 7:00–8:30 | Diagram AES/TLS, hasil crypto/integration dan HTTPS smoke | Ciphertext disk, roundtrip/tamper, CA verification; tidak menampilkan key atau merusak berkas live |
| 8:30–9:30 | Logout → SSO admin → Jejak aktivitas | Event/aktor/role/waktu/action/result/correlation aktual |
| 9:30–11:00 | Actions, risk/remediation, matriks tugas | Tiga job CI dan scope test; finding lokal diperbaiki; batas produksi |
| 11:00–12:00 | Status mitra/video | Tampilkan PENDING jika sesi belum dilaksanakan; tidak mengganti kegiatan eksternal dengan simulasi |

Waktu ini usulan internal, bukan klaim durasi wajib dosen. Untuk cuplikan 60–120 detik ikuti `../design/FINAL_DEMO_GUIDE.md`. Detail request yang aman dan hasil yang diharapkan tersedia pada panduan utama.

## Mengulang dan troubleshooting

- Daftarkan siswa sintetis baru atau pilih draft fixture yang belum digunakan. Registrasi publik hanya membuat akun lokal; SSO akun baru memerlukan provisioning/link issuer+subject oleh operator. Untuk demo SSO langsung gunakan fixture yang sudah tertaut.
- Logout SSO mempunyai konfirmasi pada aplikasi dan provider. Jika provider masih menampilkan akun lama, selesaikan logout sebelum berganti role.
- 401: login ulang. 403: periksa role/owner/status; jangan melemahkan policy agar presentasi terlihat berhasil. 429: tunggu jendela pembatasan; hindari reload/login berulang cepat.
- Sertifikat gagal: periksa CA dan waktu host; jangan gunakan `-k` sebagai bukti TLS. Provider tidak tersedia: jalankan launcher existing, tanpa membuat realm/key baru.
- Salah memilih file: pakai PDF/JPG/PNG sesuai jenis dan ukuran yang ditampilkan. Dokumen terverifikasi terkunci sesuai workflow; gunakan draft baru untuk ulang upload.
- Simpan database, `.local`, key dan sertifikat. Reset disposable yang ada dalam panduan lama tidak diperlukan untuk release ini.
