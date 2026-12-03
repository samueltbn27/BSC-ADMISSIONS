# Matriks pemenuhan tugas dosen

## Sumber yang benar-benar diperiksa

Berkas lokal tersedia: `UTS MANPRO ke 2_20262027.docx` di Downloads. SHA-256: `eeee0c7822f02f4a2599a39a9f8c4f651c21495fa9c4380a6a81873568eaa356`. Seluruh teks/tabel diekstrak dan halaman tunggal hasil render diperiksa. Identitas yang terbaca: IFB-401 Manajemen Proyek, Asep Nana Hermana, ST., MT., presentasi 03 Desember 2026, kelas CC/DD. Isi memuat Sub-CPMK 4/5, empat elemen keamanan dengan seluruh aktor, kerja sama satu tim lain untuk vulnerability/penetration testing, kedua peran Blue/Red, dan video.

Nama persis yang diminta, `UTS MANPRO ke 2_20262027(1).docx`, tidak ditemukan pada lokasi yang diperiksa. Nama tanpa `(1)` tidak dianggap bukti bahwa kedua file identik. Matriks ini memakai isi dokumen tersedia yang telah diperiksa; jika salinan `(1)` berbeda, lakukan rekonsiliasi. Dokumen asli/render privat berada di luar Git; tidak ada klaim versi dosen yang belum diperiksa.

PASS di sini berarti artefak/implementasi dan bukti yang disebut tersedia, bukan keputusan nilai dosen, review independen, atau kesiapan produksi. Hasil lokal berasal dari run security/redesign 2 Desember; hasil CI dipisahkan dan diikat ke SHA pada [release status](RELEASE_STATUS.md).

| ID | Kebutuhan dalam soal | Implementasi / artefak | Bukti aktual dan batas | Status |
|---|---|---|---|---|
| UTS-01 | Threat Modeling STRIDE | `../security/THREAT_MODEL.md`, `STRIDE_MATRIX.md`, `RISK_REGISTER.md` | Context/DFD, aset/aktor/batas trust, 9 ancaman dipetakan ke kontrol/source/test | PASS untuk model implementasi saat ini |
| UTS-02 | RBAC | `backend/src/middlewares/auth.ts`, `security/policy.ts`, fungsi SQL | Tiga role; gate backend/SQL; policy unit dan integrasi 401/403; bukan hanya menu | PASS |
| UTS-03 | ABAC | `policy.ts`, migration 002/004, routes aplikasi/dokumen | Owner dari DB, role sesi terverifikasi, lifecycle draft/correction/under_review; non-owner dan locked-write ditolak pada integrasi | PASS |
| UTS-04 | OAuth 2.0 | `backend/src/modules/auth/oidc.routes.ts`, Keycloak | Code flow + PKCE S256, state, binding/TTL satu kali; browser provider nyata | PASS lokal |
| UTS-05 | OpenID Connect | OIDC callback, `bsc_auth.resolve_identity` | Nonce/issuer/audience/expiry/JWKS signature; tiga role SSO/logout; negative protocol tests. Role tetap DB | PASS lokal + protocol tests |
| UTS-06 | Encryption | `encryption.ts`, `storage.ts`, HTTPS server/PG pool | AES-256-GCM file dengan key security-mode, Argon2id password, CA-verified TLS; tamper/wrong AAD/key dan roundtrip | PASS pada dokumen/TLS; PII kolom/backup belum dienkripsi per kolom |
| UTS-07 | Audit Trail | migration 004, `audit.ts`, admin audit page | Event aktual, metadata minimal, admin-only, append-only runtime; audit gagal → 503/revoke; audit bisnis SQL | PASS pada cakupan event yang diimplementasikan |
| UTS-08 | Seluruh aktor | Pengunjung, applicant, committee, admin; DBA/maintainer/CI dan provider sebagai aktor operasional | Browser flow/SSO tiga role, anon/RBAC tests, privilege SQL dan DFD | PASS; DBA bukan role registrasi publik |
| UTS-09 | Mengelola sprint | `../security/SPRINT_BACKLOG.md`, RTM, implementation log, change log, Git history | Story/dependency/acceptance/DoD/status tersedia. Kehadiran ceremony, persetujuan estimasi dan aktivitas tim tidak direkayasa | PARTIAL — artefak teknis tersedia; aktivitas Scrum tim perlu bukti tim |
| UTS-10 | Configuration management | Feature branch/PR #3, migrations/checksum, dependency lock, theme/config templates | Main tetap utuh; security dan UI terintegrasi; migration 001–003 tidak ditulis ulang | PASS untuk konfigurasi source; produksi belum divalidasi |
| UTS-11 | Secure coding Python | `scripts/security_demo.py`, `security_baseline.py`, migration/CI tooling | Argv subprocess tanpa shell, private write/no-follow, guard target localhost/CI; Python 5/5; Bandit high gate | PASS untuk scope tooling; backend existing tetap TypeScript |
| UTS-12 | Code review | `../security/SECURE_DEVELOPMENT.md`, diff dan PR #3 | Self-review implementer tersedia; PR nyata siap review | PARTIAL — approval independen anggota tim belum tersedia |
| UTS-13 | Secret management | `.gitignore`, private config/key/realm/account files, env examples | Random bootstrap, 0600, symlink/key checks, Gitleaks lokal dan CI. Tidak ada secret dalam paket | PASS lokal/CI; KMS/rotation/restore masih terbuka |
| UTS-14 | Dependency management | Kedua `package-lock.json`, `npm ci`, npm audit, scanner pin | SCA backend/frontend nol vulnerability pada run yang dirujuk. Tag action/image belum seluruhnya SHA/digest pinned | PASS gate saat run; hardening supply chain PARTIAL |
| UTS-15 | Pipeline integrasi | `.github/workflows/security.yml` | Tiga job GitHub Actions nyata: build-test-sca, database, sast-secrets; tautan/SHA pada status release | PASS pada run selesai yang dicatat; cek lagi tip PR |
| UTS-16 | Unit/integration testing | `backend/tests/`, `tests/`, SQL integrity | Lokal 44 backend, 84 SQL, 5 Python; job DB CI menyalakan kedua opt-in. Job unit terpisah sengaja skip integrasi | PASS; bukan suite browser CI |
| UTS-17 | SAST | Semgrep custom 4 rules + Bandit | Custom Semgrep nol findings; Bandit 0 high, 14 medium/29 low ditriase. High-only gate bukan zero-findings | PASS gate; residual tercatat |
| UTS-18 | SCA | npm audit kedua package | Nol vulnerability pada run lokal/CI yang dirujuk; snapshot berubah seiring advisory | PASS saat run |
| UTS-19 | DAST terkontrol | `scripts/security_baseline.py` | Sembilan check HTTPS localhost, CA verified, tanpa mengikuti redirect ke target luar; bukan pentest lengkap/ZAP | PASS smoke lokal |
| UTS-20 | Risk register | `../security/RISK_REGISTER.md` | Likelihood×impact, residual, kontrol dan follow-up; key/upload residual OPEN | PASS artefak; bukan penerimaan risiko produksi |
| UTS-21 | Tindak lanjut temuan | Findings/remediation register, Git dan test | Logout, sertifikat AKI, GCM tag dan parsing diperbaiki/retest. Bundle warning besar ditutup oleh lazy routes; annotation dependency tersisa | PASS untuk perbaikan lokal; tidak ada finding mitra palsu |
| UTS-22 | Kerja sama satu tim lain, vulnerability/penetration test | [Paket kolaborasi](EXTERNAL_COLLABORATION.md), RoE/assessment plan existing | Belum ada identitas mitra, persetujuan, sesi atau hasil aktual | PENDING EXTERNAL EXECUTION |
| UTS-23 | Kedua peran Blue dan Red | Session A/B dalam paket kolaborasi | Peran direncanakan; belum dijalankan | PENDING EXTERNAL EXECUTION |
| UTS-24 | Bukti video | Panduan final, cue video dan checklist | Naskah siap; video aktual dan persetujuan peserta belum ada | PENDING EXTERNAL EXECUTION |

Path source pada tabel dihitung dari root repository. [Indeks bukti](SCREENSHOT_INDEX.md) menghubungkan 13 kelompok presentasi dengan gambar dan bukti nonvisual yang tepat. Tidak ada klaim implementasi ini selesai pada Sprint 1 tanggal 2–8 November.
