# Remediation dan retest

Scope: developer self-review lokal, bukan laporan pentest mitra.

| Finding | Perubahan | Retest aktual | Residual / follow-up |
|---|---|---|---|
| F-01 | Logout response redirect digunakan oleh layout; hook hanya clear cache | Browser siswa/panitia logout provider, auth/me 401 | Sesi memory satu proses; logout memerlukan provider tersedia untuk end-session |
| F-02 | AKI/SKI/critical key usage pada local cert generator | Python HTTPS dengan CA verification, 9 checks PASS | Trust manual CA lokal, cert 30 hari, renewal belum otomatis |
| F-03 | AES-GCM authTagLength eksplisit 16 | Unit encryption dan live encrypted upload/download PASS | KMS/rotation/backups belum ada |
| F-04 | Stored MIME allowlist sebelum response attachment; dokumentasi sink exception | PDF bytes identik, cross-owner 403 | Antivirus/CDR dan konten aktif PDF belum ditangani |
| F-05 | JSX entities pada tiga label | Frontend tsc/Vite PASS | Lihat Semgrep retest final |

F-06–08 ditriase berdasarkan data flow dan trust boundary. Temuan tidak dihapus dengan blanket suppression; report full Bandit tetap 43 (0 high/14 medium/29 low). Penerimaan risiko produksi tetap memerlukan reviewer/pemilik, bukan keputusan dokumen ini.

Untuk temuan eksternal berikutnya catat: finding ID, owner perbaikan, commit, test expected/actual, tanggal, verifier dan status. Semua field tersebut sekarang belum tersedia. Jangan menyimpulkan hasil antarkelompok dari retest pengembang.
