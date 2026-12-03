# Paket presentasi final UTS 2

Disiapkan 2–3 Desember 2026 untuk BSC Admissions. Paket ini merujuk implementasi existing, bukan fitur baru atau bukti deployment resmi sekolah. Semua akun, profil dan dokumen pada bukti aplikasi bersifat sintetis.

Mulai dari [quickstart](QUICKSTART.md), lalu [panduan empat elemen](UTS2_FINAL_PRESENTATION_GUIDE.md). Gunakan [matriks tugas dosen](UTS_REQUIREMENTS_MATRIX.md) untuk menjawab pertanyaan penilaian, [indeks bukti](SCREENSHOT_INDEX.md) untuk memilih gambar, dan [status release](RELEASE_STATUS.md) untuk commit/PR/CI aktual. [Paket kolaborasi](EXTERNAL_COLLABORATION.md) tetap **PENDING EXTERNAL EXECUTION**.

## Isi

```text
presentation/
  README.md
  QUICKSTART.md
  UTS2_FINAL_PRESENTATION_GUIDE.md
  UTS_REQUIREMENTS_MATRIX.md
  SCREENSHOT_INDEX.md
  RELEASE_STATUS.md
  EXTERNAL_COLLABORATION.md
  screenshots/       # pilihan terbatas dari 129 screenshot aktual
  diagrams/          # diagram teknis berdasarkan source, bukan screenshot runtime
  evidence/          # manifest, hasil HTTPS dan ringkasan CI yang direduksi
```

Screenshot hanya membuktikan keadaan yang terlihat. Penolakan API, enkripsi file, validasi token dan privilege SQL dibuktikan oleh source/test/log terkait; gambar dashboard tidak menggantikannya. Bukti lama dan versi lengkap tetap berada di `../design/` serta `../security/`.

Tidak ada password, token, private key, realm atau akun lokal lengkap dalam paket ini. Dokumen soal asli tidak disalin ke repository publik. Pembacaan soal dan identitas file dijelaskan di matriks.
