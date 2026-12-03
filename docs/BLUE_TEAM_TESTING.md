# Hasil verifikasi Blue Team — 3 Desember 2026

Scope aktual: proses/cluster sintetis terpisah pada laptop pengembang. Ini **bukan** bukti akses perangkat kedua, pengujian kelompok mitra atau kegiatan bersama dosen yang sudah dilaksanakan.

| Pemeriksaan | Status | Bukti aktual / batas |
|---|---|---|
| Backend/frontend build | PASS | `blue_team.py start` benar-benar menjalankan kedua build; build langsung juga berhasil. Dua warning annotation Zod existing tetap ada |
| Backend unit-only | PASS | 47 pass, 3 skipped pada dua file integrasi karena flag opt-in belum aktif |
| Backend + PostgreSQL/security integration | PASS | 50/50, 11 files, tanpa skipped; `RUN_DB_TESTS=1 RUN_SECURITY_TESTS=1` pada cluster Blue Team port 55442 |
| Python | PASS | `python3 -m unittest discover -s tests -p 'test_*.py' -v`: 8/8 |
| HTTPS/LAN protocol checks | PASS | **45/45**, [JSON hasil aktual](blue-team/evidence/https-checks.json), dijalankan dengan `python3 tests/blue_team_lan.py`; seluruh koneksi memakai CA verification |
| SSO end-to-end protokol | PASS | Keycloak form asli → kredensial sintetis → callback backend → validasi code/JWKS/state/nonce/PKCE → sesi role siswa/panitia/admin → logout. Ini pengujian HTTP, bukan browser visual |
| RBAC/ownership/state/upload encryption | PASS | Suite integration existing tetap lulus; HTTPS checks juga menolak anonymous/wrong role/other applicant dan Origin asing |
| Monitoring privat | PASS | Wi-Fi IP menolak koneksi ke port 9445/55442/9544/9545/9546 dari laptop yang sama; Host/Origin/cross-site guard diuji. Tetap perlu pembuktian dari perangkat kedua |
| Correlation/audit | PASS | Header `X-Request-Id` cocok dengan live event dan row security audit tersimpan. Audit bisnis tetap terpisah sesuai skema |
| Privilege monitor DB | PASS | SELECT kolom audit terbatas diizinkan; users/external identities serta mutasi audit ditolak |
| Gangguan layanan terkontrol | PASS | Hanya provider native Blue Team dihentikan; monitor tetap tersedia, health berubah DOWN, proxy menghasilkan 502 dan live `server.error`. Provider kemudian dipulihkan lewat stop/start |
| Start/stop dan preservasi | PASS | Stop benar-benar menutup port latihan; demo 4443/provider 8443 tetap HTTP 200 dengan CA verified. Hash config/key/cert/realm/account existing tetap sama setelah startup berikutnya; key dokumen/akun Blue Team juga dipertahankan |
| Retensi/sanitasi log | PASS | Buffer 300 dan rotasi tiga file diuji. Log aktual berpermission privat, berbatas ukuran, tidak mengandung password akun/DB yang dibuat. CLI logs benar-benar dijalankan, Ctrl+C hanya menghentikan pembaca |
| Telegram tanpa konfigurasi | PASS | `telegram-test` mengembalikan `DISABLED`; monitoring tetap aktif. Mock unit menguji label tetap, kegagalan jaringan, cooldown dan batas global |
| Telegram kiriman nyata | NOT RUN | Token/chat belum disediakan; tidak ada klaim pesan diterima |
| Browser QA monitoring privat | PASS | Desktop 1484 px dan mobile 390 px tanpa overflow halaman; grafik aktual, jeda/lanjut/perbarui, live events dan tab audit berisi row/korelasi nyata diperiksa; empat screenshot aktual diperiksa visual |
| Browser QA aplikasi pada IP LAN | BLOCKED | Browser pengujian masih menampilkan `NET::ERR_CERT_AUTHORITY_INVALID` pada IP LAN; tidak melewati warning TLS. Monitoring localhost dapat dibuka, tetapi itu tidak membuktikan trust CA IP LAN pada seluruh browser/perangkat |
| Perangkat kedua / sesi mitra / video | PENDING EXTERNAL EXECUTION | Memerlukan Wi-Fi, trust CA perangkat mitra, persetujuan scope dan pendampingan dosen |

Pengguna melaporkan halaman sempat tampil, hilang, kemudian dapat dibuka kembali ketika akses LAN sudah dipulihkan. Ini dicatat sebagai laporan pengguna tentang keterjangkauan halaman, bukan observasi independen perangkat kedua atau bukti seluruh fitur berjalan di perangkat mitra. Pengujian stop/start operator sebelumnya memang menimbulkan jeda akses; setelah laporan tersebut layanan dipertahankan aktif tanpa restart.

Screenshot monitor aktual: [desktop](blue-team/evidence/monitor-desktop.png), [audit database](blue-team/evidence/monitor-audit.png), [live events](blue-team/evidence/monitor-events.png), [mobile](blue-team/evidence/monitor-mobile.png). Screenshot desktop/mobile diambil ketika polling dijeda agar data dapat dibaca; polling sudah dilanjutkan kembali. Gambar tidak berisi credential atau identitas pribadi. Angka failure pada layar berasal dari pemeriksaan negatif yang disengaja, bukan klaim serangan kelompok mitra.

Pemeriksaan akses terakhir menunjukkan IP Wi-Fi aktual `192.168.138.180`, listener aplikasi/SSO pada alamat tersebut, serta landing/health/catalog/discovery HTTP 200 dengan CA verified. Monitoring tetap bind `127.0.0.1:9445`. Firewall macOS saat diperiksa sudah nonaktif dan Node diizinkan menerima koneksi; script tidak menonaktifkan/mengubah firewall dan hasil ini tidak boleh disebut bukti firewall aktif. Sesuaikan izin aplikasi melalui pengaturan firewall operator sesuai kebijakan dosen tanpa mematikan firewall untuk sesi ini.

Percobaan integrasi awal menghasilkan tiga kegagalan karena cluster sudah dihentikan ketika test dimulai; ketiganya lulus setelah cluster sehat dan suite diulang. Startup awal juga menemukan leaf certificate belum memiliki Authority Key Identifier yang diperlukan pemeriksaan TLS ketat Python; ekstensi diperbaiki, lalu seluruh pemeriksaan HTTPS lulus. Kegagalan awal tersebut tidak dihitung sebagai PASS.

Custom Semgrep gate, pemeriksaan dependency dan secrets dijalankan sebelum pengiriman; hasil CI pada PR adalah rujukan final untuk commit remote. Scanner custom hanya mencakup rule yang dikonfigurasi, bukan jaminan seluruh kerentanan terdeteksi. Java 25/Netty dapat mengeluarkan warning deprecated API. Tidak ada migration/workflow existing yang dihapus atau diubah untuk meluluskan gate.

File utama: `scripts/blue_team.py`, `backend/src/blue-team/*`, middleware telemetry/audit correlation, `frontend/src/pages/blue-team.tsx`, serta fixture-directory override yang mempertahankan default demo existing. Schema aplikasi dan kontrak API bisnis tetap dipertahankan.

Untuk operator: [setup, CA, Telegram, monitoring dan checklist sesi](BLUE_TEAM_GUIDE.md). Monitoring mempercayai proses/pengguna lokal laptop; tidak dirancang sebagai SIEM atau layanan produksi. Audit PostgreSQL append-only tidak dipangkas otomatis. Sesi serta agregat monitoring masih berbasis memori; notifikasi best effort. Kegiatan Red/Blue aktual tetap pending.
