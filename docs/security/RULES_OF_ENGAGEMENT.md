# Rules of Engagement — draft untuk disepakati

**PENDING EXTERNAL EXECUTION — belum merupakan izin pengujian antarkelompok.**

| Field wajib | Nilai yang harus diisi sebelum pelaksanaan |
|---|---|
| Kelompok pemilik | BSC Admissions; wakil pemberi izin: BELUM DIISI |
| Kelompok mitra / peserta | BELUM DIISI — identitas tidak diasumsikan |
| Penanggung jawab dan kanal privat | BELUM DIISI kedua kelompok |
| Persetujuan pemilik / pendamping dosen | BELUM DIISI, tanggal dan bukti persetujuan |
| Target Session A | Usulan lokal `https://localhost:4443`, provider `https://localhost:8443`; hanya instance yang diberikan pemilik |
| Target Session B | BELUM DIISI; tidak ada target mitra yang diotorisasi sekarang |
| Waktu / zona waktu | BELUM DIISI, Asia/Jakarta |
| Akun / role yang diizinkan | Akun sintetis yang disediakan pemilik, dikirim privat; tanpa password di dokumen |
| Metode yang diizinkan | Request manual terbatas dan checklist pada assessment plan; scanner hanya setelah daftar tool disepakati |
| Batas request | Usulan maksimal 1 request/detik, tanpa concurrency; harus disetujui pemilik |
| Data / evidence retention | Data sintetis, screenshot direduksi, folder privat; usulan hapus raw bukti setelah penilaian sesuai kesepakatan |

Out of scope: sistem publik, jaringan lain, akun nyata, DB superuser, ekstraksi secrets, DoS/load test, phishing, brute force, destructive write, perubahan akses, persistence dan eksekusi kode berbahaya. Pengujian invalid upload memakai file dummy inert, bukan malware.

Stop conditions: layanan melambat/error tak terduga, muncul data nyata/secrets, scope ambigu, pemilik meminta berhenti, batas waktu habis. Hentikan request segera, amankan bukti minimum, beri tahu pemilik lewat kanal yang disepakati. Jangan mencoba memperluas akses untuk membuktikan dampak.

Pelaporan: beri finding ID, target+commit, timestamp, akun/role sintetis, langkah minimum, expected/actual, correlation ID jika ada, severity dan rekomendasi. Hilangkan cookie/token/password. Pemilik menilai risiko dan menyetujui fix; tester melakukan retest hanya dalam scope yang sama.

Persetujuan Session A: pemilik ___ / mitra ___ / tanggal ___.
Persetujuan Session B: pemilik ___ / BSC ___ / tanggal ___.
Rekaman memerlukan persetujuan peserta dan pemeriksaan frame sebelum dibagikan.
