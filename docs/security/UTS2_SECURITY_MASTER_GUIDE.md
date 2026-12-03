# UTS 2 Security — BSC Admissions
Tanggal implementasi/verifikasi: 2 Desember 2026. Presentasi: 3 Desember 2026.
Prototype akademik; seluruh akun dan berkas uji sintetis.

**Pembaruan final release:** PR #3 sudah merged ke main `60053d8`, termasuk security dan UI. CI implementasi `999e261` PASS tiga job. Gunakan [paket presentasi](../presentation/README.md), [panduan empat elemen](../presentation/UTS2_FINAL_PRESENTATION_GUIDE.md) dan [release status](../presentation/RELEASE_STATUS.md). Screenshot pada `evidence/` adalah bukti UI sebelum redesign, bukan tampilan terkini. Status Red/Blue dan video tetap pending.

## Entry point
- [Sprint backlog dan traceability](SPRINT_BACKLOG.md)
- [Threat model dan diagram](THREAT_MODEL.md), [STRIDE](STRIDE_MATRIX.md), [risk register](RISK_REGISTER.md)
- [RBAC/ABAC](RBAC_ABAC.md), [OAuth 2.0/OIDC](OAUTH2_OIDC.md)
- [Encryption](ENCRYPTION.md), [Audit trail](AUDIT_TRAIL.md)
- [Pengujian dan scanner](SECURITY_TEST_RESULTS.md), [review/checklist](SECURE_DEVELOPMENT.md)
- [Assessment plan](SECURITY_ASSESSMENT_PLAN.md), [RoE](RULES_OF_ENGAGEMENT.md)
- [Temuan](FINDINGS_REGISTER.md), [remediation](REMEDIATION_REPORT.md), [Red/Blue Team](RED_BLUE_TEAM_REPORT.md)
- [Demo](DEMO_SECURITY_GUIDE.md), [video](VIDEO_RECORDING_SCRIPT.md), [narasi](PRESENTATION_SCRIPT.md), [checklist](RECORDING_CHECKLIST.md)
- [Git delivery dan blocker izin](GIT_DELIVERY.md), [deskripsi PR siap review](PULL_REQUEST.md)

## Kebutuhan resmi dan sumber
Soal lokal `UTS MANPRO ke 2_20262027.docx` kini telah dibaca dan satu halaman render diperiksa. Isi mengonfirmasi empat kebutuhan UTS IFB-401 (Asep Nana Hermana, ST., MT.): STRIDE; RBAC/ABAC; OAuth 2.0/OIDC; encryption/audit, serta Sub-CPMK-4/5. Nama persis dengan `(1)` belum ditemukan dan tidak diasumsikan identik. Hash, provenance, matriks tiap kebutuhan, kerja sama kedua peran dan video tersedia pada [matriks resmi yang diperiksa](../presentation/UTS_REQUIREMENTS_MATRIX.md).

## Arsitektur dan aktor
Sebelum sprint: React → Express session → PostgreSQL functions, private plaintext files.
Sesudah: React HTTPS → Express (policy, OIDC relying party, audit) → PostgreSQL TLS; Keycloak HTTPS sebagai provider; AES-GCM pada dokumen.
Aktor bisnis tetap siswa/applicant, panitia/committee, admin. Pengunjung anonim membaca katalog. DBA/migrator dan CI adalah aktor operasional, bukan role registrasi publik; Keycloak adalah komponen eksternal terhadap aplikasi.
Role/atribut bisnis berasal dari PostgreSQL. Provider bertanggung jawab atas autentikasi issuer+subject. Tidak ada penautan otomatis berdasarkan email atau promosi role dari token.

## Startup lokal dari checkout security
Prasyarat: Node 24, Python 3.9+, OpenSSL, PostgreSQL 18, Docker/OrbStack aktif; port 4443, 8443, 55441 kosong.
```sh
npm --prefix backend ci
npm --prefix frontend ci
# Hanya bila belum ada demo: python3 scripts/demo.py setup
# Hentikan backend Demo V1 sebelum langkah berikut.
python3 scripts/security_demo.py setup
npm --prefix backend run build
npm --prefix frontend run build
```
Terminal A: `python3 scripts/security_demo.py idp`.
Tunggu realm bsc terimpor, lalu terminal B: `python3 scripts/security_demo.py start`.
Buka https://localhost:4443/login → Masuk dengan SSO Sekolah.
Provider: https://localhost:8443/realms/bsc.
Akun: file lokal `.local/demo/accounts.json` mode 0600. Tidak ada password permanen dalam source.
Impor CA `.local/security/ca.pem` ke trust store browser untuk demo manual (gunakan trust hanya untuk CA lokal ini dan cabut sesudah demo). Jangan pernah impor private key. CLI memakai CA eksplisit; Node memakai NODE_EXTRA_CA_CERTS dari startup script.

## Data existing dan reset
Setup security menambah migration 004 pada database demo yang memiliki marker valid. File existing dienkripsi offline secara atomik; menjalankan setup ulang memverifikasi envelope dan tidak mereset database.
Jangan hilangkan document.key selama ciphertext masih diperlukan. Menyalin key baru bukan prosedur rotasi.
Untuk reset ulang: hentikan backend/provider; jalankan reset Demo V1 terlebih dahulu, lalu setup security. Bila reset akun, realm.json lama harus diarsipkan di lokasi privat, lalu dibuat ulang sebelum provider dimulai agar subject dan kredensial sinkron. Jangan menghapus database tim/produksi.
Security mode mengganti konfigurasi backend lokal ke HTTPS 4443. Demo V1 merged melalui PR #2; security dan redesign sudah merged melalui PR #3.

## Hasil dan batas klaim
Empat elemen inti memiliki implementasi runtime dan test. Lihat evidence terperinci pada SECURITY_TEST_RESULTS.md.
Push awal pernah ditolak karena scope workflow; setelah otorisasi manual, push/PR berhasil dan workflow implementasi benar-benar PASS 3/3 job. Bukti run dan status tip dokumentasi terpisah tersedia pada release status; bukan sekadar YAML atau hasil lokal.
Kegiatan antarkelompok dan rekaman video aktual: PENDING EXTERNAL EXECUTION.
FileVault teramati aktif pada host; database field PII tidak dienkripsi per kolom. Database backup/remote disk belum diverifikasi.
Keycloak memakai H2 disposable dan mode development, container lokal UID 0 dengan cap-drop/no-new-privileges, bukan konfigurasi produksi.
Sesi masih in-memory, token OAuth tidak disimpan di localStorage/browser, audit belum disalin ke sistem independen, upload belum antivirus/CDR. Lazy routes mengatasi warning chunk >500 kB; annotation dependency masih tersisa.
