# Laporan Pengujian — Full-Stack MVP

Final release: [Actions run 46880118082](https://github.com/samueltbn27/BSC-ADMISSIONS/actions/runs/46880118082) pada `999e261` SUCCESS tiga job, termasuk 44 full backend/84 SQL/5 Python. [Paket presentasi](../presentation/README.md) menyimpan cuplikan bukti dan [status release](../presentation/RELEASE_STATUS.md) membedakan CI baseline, tip dokumentasi, HTTPS aktual dan kegiatan eksternal pending. Angka lokal/browser di bawah tetap memiliki provenance run sebelumnya; tidak diklaim otomatis dijalankan ulang.

Hasil terkini setelah redesign 2 Desember 2026: [Visual & Regression QA](../design/VISUAL_QA_REPORT.md). Build frontend/backend, 44 backend tests tanpa skipped, 84 SQL assertions, **5** Python tests dan 9 HTTPS checks benar-benar dijalankan ulang. Bukti browser mencakup alur vertikal, SSO ketiga role, 132 pemeriksaan route/viewport, 17 pemeriksaan interaksi dan 541 sampel kontras. Cakupan/limit serta GitHub Actions dipisahkan dari hasil lokal. Bagian berikut merupakan riwayat, bukan hasil build terbaru.

Hasil security sprint 2 Desember 2026 tersedia pada [Security Test Results](../security/SECURITY_TEST_RESULTS.md): 44 backend tests dengan DB/security aktif, 84 SQL assertions, 4 Python tests, TLS/encryption/OIDC/audit integration, browser role smoke dan scanner. Bagian historis di bawah dipertahankan untuk provenance; tidak menggantikan hasil terbaru atau menyatakan pentest eksternal selesai.

Tanggal: 9 November 2026. Lingkungan: Windows 11, Node 24.15, PostgreSQL 18.6 (lokal).

## Backend (Vitest + Supertest)

`cd backend && npm test` — **25 tes lulus** (4 file):

| File | Cakupan |
|---|---|
| `argon2id.test.ts` | Hash PHC memenuhi constraint DB, roundtrip, salt acak, tolak non-PHC |
| `session.test.ts` | Sesi: buat/baca/hapus/kedaluwarsa |
| `auth.test.ts` | Register (normalisasi email, cookie), konflik email, password pendek, login sukses/salah/tidak dikenal/suspended, me tanpa sesi, logout |
| `security.test.ts` | CSRF origin asing, RBAC (admin/panitia menolak siswa), validasi input, redaksi SQLSTATE |

Pengujian di atas memakai mock lapisan DB sehingga berjalan tanpa database live.
Tes integrasi database nyata tersedia via `RUN_DB_TESTS=1 npm test`
(registrasi → login → profil → konflik email) dan **tidak mengklaim lulus**
sebelum dijalankan terhadap database tersedia.

## Database (existing, dari PR #1)

- `make check` dan `make test` (76 assertion SQL + 3 unit test) — lihat
  [TEST_RESULTS.md](../database/TEST_RESULTS.md). Hasil tersebut dari pekerjaan database sebelumnya;
  pengujian ulang pada mesin ini tertunda karena **Smart App Control Windows** memblokir
  `plpgsql.dll` unsigned PostgreSQL (kebijakan OS, bukan kode). Setelah SAC dimatikan,
  migration 001-003 dapat diterapkan kembali pada cluster baru.

## Build

- Backend: `npm run build` (tsc) berhasil.
- Frontend: `npm run build` (tsc + vite build) berhasil.
  Catatan: pada mesin dengan Smart App Control, rollup native diganti
  `@rollup/wasm-node` (lihat package.json) agar bundling tidak diblokir kebijakan OS.

## E2E manual (direkomendasikan)

1. Seed + migrate DB, aktifkan satu periode (opsi admin/DBA).
2. `cd backend && npm run dev`; `cd frontend && npm run dev`.
3. Alur calon siswa: registrasi → biodata → buat pendaftaran → unggah dokumen → submit.
4. Promosikan admin (DBA) lalu buat panitia via `/admin/petugas`.
5. Panitia: verifikasi dokumen, transisi status.
6. Admin: tetapkan & publikasikan hasil; siswa melihat hasil di `/siswa/hasil`.
# Testing Report — continuation audit (2 December 2026)

The continuation audit ran the following checks against `feature/demo-v1-uts` at `240df99`:

| Check | Result | Evidence |
|---|---|---|
| Python tooling tests | PASS | `python3 -m unittest discover -s tests -p 'test_*.py' -v`: 3/3 |
| Backend dependency install/audit | PASS | `npm ci`; npm audit reported 0 vulnerabilities |
| Frontend dependency install/audit | PASS | `npm ci`; npm audit reported 0 vulnerabilities |
| Backend unit/HTTP suite | PASS | `npm test`: 25 passed, 2 skipped in 4 files |
| Backend production build | PASS | `npm run build` |
| Frontend production build | PASS | `npm run build`; non-blocking bundle-size/Zod warnings |
| PostgreSQL integration suite | NOT RUN | No PostgreSQL demo cluster configured in this new checkout |
| Browser E2E/screenshot capture | NOT RUN | No browser E2E harness configured for this continuation |

The skipped backend tests are the opt-in database integration tests. These results do not certify the complete applicant-to-committee flow; see [Requirements Traceability](../REQUIREMENTS_TRACEABILITY.md) for per-requirement evidence and gaps.

## Verification rerun — 2 December 2026

Pengujian berikut dijalankan ulang pada checkout `/Users/hoesnicodes/Developer/BSCAdmission`, branch `feature/demo-v1-uts`, commit `4049709`:

| Check | Result | Evidence |
|---|---|---|
| Python tooling | PASS | `python3 -m unittest discover -s tests -p 'test_*.py' -v`: 3/3 |
| Backend unit/HTTP | PASS | `npm test`: 25 passed, 2 skipped tanpa `RUN_DB_TESTS`; skip memang suite integrasi DB |
| Backend integration | PASS | `RUN_DB_TESTS=1 npm test`: 27/27 passed, 5 test files |
| PostgreSQL isolated migration/seed | PASS | `python3 scripts/demo.py test-db`: 76 SQL assertions; concurrent migration, repeat seed, rollback/reapply, checksum rejection, dan data rollback guard |
| Demo database bootstrap | PASS | `python3 scripts/demo.py setup`: migration 001–003, reference seed, 6 akun sintetis, 1 periode, 3 aplikasi, fixtures |
| Backend build | PASS | `npm --prefix backend run build` |
| Frontend build | PASS | `npm --prefix frontend run build`; hanya warning bundle >500 kB dan annotation Zod dari dependency |
| API vertical flow | PASS | register → login → profile → draft → 3 upload valid → fake upload 400 → submit → committee review → 3 approve → verified; role/anonymous checks 403/401 |
| Admin RBAC smoke | PASS | admin dashboard 200; anonymous dashboard 401 |
| Browser smoke/E2E evidence | PASS (smoke) | Ego browser membuka landing, login/dashboard siswa, status, login/dashboard panitia; screenshot ada di `docs/testing/screenshots/` |

Browser automation memakai akun sintetis dari `.local/demo/accounts.json`; tidak ada password yang dicetak ke output atau disimpan ke Git. Alur file upload dan transisi verifikasi diuji penuh lewat API yang sama dengan frontend; browser screenshot memverifikasi render dan session routing pada halaman utama siswa/panitia.

## Remaining quality limits

- Belum ada test runner browser otomatis yang dipelihara di repository; bukti browser di atas adalah smoke/E2E manual terotomasi pada browser lokal.
- Belum ada antivirus/CDR, load test, TLS deployment, backup/restore, atau uji penetrasi produksi.
- Warning ukuran bundle frontend tidak memblokir build, tetapi code-splitting layak menjadi pekerjaan berikutnya.
