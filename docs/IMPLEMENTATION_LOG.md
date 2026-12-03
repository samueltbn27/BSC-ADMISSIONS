# Implementation Log

## 3 December 2026 — final release and presentation handoff

- Verifikasi OAuth scope `workflow` berhasil; push `feature/professional-ui-ux` di `999e261` berhasil dan PR #3 dibuat memakai deskripsi security/UI yang tersedia. Tiga job run `46880118082` benar-benar SUCCESS; full DB job 44/44 backend + 84 SQL, Python 5, builds/scanners/SCA/secrets.
- Saat paket presentasi disusun, akun `hoesnial` melakukan merge PR #3. Fetch memverifikasi main `60053d8` bertree sama dengan feature teruji; agent tidak melakukan merge. Perubahan dokumentasi belum committed dipertahankan saat beralih ke `codex/uts2-presentation-release` dari main.
- Soal lokal dengan nama tanpa suffix `(1)` dibaca, teks/tabel diekstrak dan satu halaman render diperiksa. Filename/hash dan batas verifikasi dicatat pada matriks; tidak mengklaim varian `(1)` identik.
- Paket `docs/presentation/`: panduan empat elemen step by step, seluruh aktor, empat diagram source, quickstart privat, matriks 24 kebutuhan, 12 dari 129 screenshot + satu capture Actions aktual, manifest hash, JSON HTTPS 9/9 serta CI metadata/log yang direduksi. Gambar diperiksa; tidak memasukkan akun/realm/key/cert privat atau dokumen soal ke Git.
- Paket kolaborasi mempertahankan PENDING EXTERNAL EXECUTION untuk izin, dua sesi Blue/Red, temuan/retest mitra dan video. Tidak ada pengujian target kelompok lain. Tidak ada source aplikasi/migration/config private yang diubah atau baseline browser/redesign yang diulang.
- Publication dan current-head CI paket dokumentasi dicatat pada release status/PR; bukti run implementasi tidak dipakai untuk mengarang hasil tip baru.

## 2 December 2026 — post-merge integration and product redesign

- Fetched remote and verified PR #1/#2 merged, main `81894a5`. Security `727ebe7` was still absent from main; created `feature/professional-ui-ux` from main and safely integrated the existing security branch in `d73a71f`. No main merge, force push or private database/key/account reset.
- Implemented shared navy/slate tokens, public/auth/app shells, role navigation, native dialogs and accessible forms; redesigned public, student, committee and admin/audit pages with actual API data. Keycloak 26.4.7 theme preserves native auth and existing identities. Implementation commit: `bcca385`.
- Actual browser review produced a baseline and three iterations. Fixed a real submitted-step DTO mismatch, expired upload handling, catalog retries and mobile wrapping. Initial JS bundle is about 311 kB; the previous large-chunk warning is resolved, two dependency annotation warnings remain.
- Regression actually run: backend build + 44 tests (no skipped), frontend build, 84 SQL assertions on a unique scratch database, 5 Python tests, 9 CA-verified HTTPS checks. Browser: complete new-student-to-verification flow, SSO/logout for all roles, 132 route/width checks, 17 targeted interaction checks and 541 contrast samples. Scans and limits are recorded in [visual QA](design/VISUAL_QA_REPORT.md).
- Versioned before/after screenshots, audit, design system, change log, sanitized browser records and [final recording guide](design/FINAL_DEMO_GUIDE.md). Local scanner logs/private data stay ignored. [Git delivery](design/GIT_DELIVERY.md) records actual push/PR status separately from local PASS results.
- Remaining limits: scoped accessibility coverage; aggregate cap 100; explicit SSO provisioning; local development IdP/session/storage; no antivirus/CDR or independent audit export; external assessment/video still pending. Historical next actions below are not the current delivery state.

## 2 December 2026 — UTS 2 security sprint

- Fetch memverifikasi PR #2 OPEN/belum merged, main `233df9b`, Demo V1 `4bd52aa`. Branch `feature/uts2-security` dibuat dari Demo V1 untuk stacked review; tidak ada merge/force push.
- Migration 004 additive menambah explicit external identity links dan append-only security events; migration 001–003 dipertahankan. Policy terpusat melengkapi fungsi SQL existing dengan atribut owner/status.
- Keycloak 26.4.7 lokal nyata, OAuth code+PKCE/OIDC via openid-client, role DB authoritative; HTTPS app/provider dan PG TLS; dokumen AES-GCM, private local key, offline conversion; admin audit viewer aktual.
- Ditemukan dan diperbaiki redirect logout SSO yang tertimpa, certificate AKI strict verification, explicit GCM tag length dan JSX parser warnings. Triage scanner tidak disamakan dengan zero risk.
- Verifikasi terbaru: 44 backend tests (DB/security opt-in aktif, termasuk tiga test audit fail-closed/minimization), 84 SQL assertions beserta migration guards, 4 Python tests, build/typecheck, SCA nol, custom/community Semgrep, Gitleaks, bounded HTTPS DAST dan browser ketiga role. Bukti/limit pada `security/SECURITY_TEST_RESULTS.md`.
- Source kebutuhan, backlog, DFD/STRIDE/risk, matrix authorization, encryption/audit, RoE/assessment, findings/remediation dan script rekaman tersedia dari `security/UTS2_SECURITY_MASTER_GUIDE.md`.
- Kolaborasi mitra dan rekaman aktual belum dilaksanakan: PENDING EXTERNAL EXECUTION. Pipeline remote mempunyai status terpisah pada delivery/PR; review implementer bukan approval anggota tim.

## 2 December 2026 — continuation audit

- Confirmed `/Users/hoesnicodes/Developer/BSCAdmission` was empty and had no `.git` directory.
- Located the prior Demo V1 checkout under the ChatGPT workspace and used the official remote to clone the repository into the requested folder.
- Fetched/pruned remote refs and checked out `feature/demo-v1-uts`, tracking `origin/feature/demo-v1-uts` at `240df99`.
- Verified remote branches: `main`, `feature/database-husni`, `PM-backend-fadlan`, `frontend-dev-hafizd`, and `feature/demo-v1-uts`.
- Verified no pull request currently exists for `feature/demo-v1-uts` through the GitHub API query. The old PR #1 is the database PR and was already merged before this continuation.
- Found no commits after `240df99` on the remote branch.

## Baseline quality evidence

- `python3 -m unittest discover -s tests -p 'test_*.py' -v`: **PASS**, 3 tests.
- `npm ci` in `backend`: **PASS**, npm audit reported 0 vulnerabilities.
- `npm ci` in `frontend`: **PASS**, npm audit reported 0 vulnerabilities.
- `npm test` in `backend`: **PASS**, 25 tests passed; 2 database tests skipped because `RUN_DB_TESTS` was not enabled.
- `npm run build` in `backend`: **PASS**.
- `npm run build` in `frontend`: **PASS**. Vite emitted a bundle-size warning (>500 kB) and non-blocking Zod annotation warnings.
- No database integration run was performed during this continuation because no PostgreSQL demo cluster was configured in the new checkout.
- No browser E2E or screenshot capture was performed during this continuation.

## Changes in this continuation

- Added `docs/REQUIREMENTS_TRACEABILITY.md` with requirement-to-file-to-acceptance-to-test mapping and evidence status.
- Added this implementation log so later work can distinguish verified evidence from inherited claims.
- Updated README wording so the pushed branch/PR state is not described as an unpublished local-only branch.

## Decision log

1. Keep `feature/demo-v1-uts` as the base: it is not merged into `main`, and it contains the complete application/database integration required by the existing Demo V1 scope.
2. Do not invent lecturer-specific acceptance criteria while the prompt contains a placeholder instead of the task brief.
3. Treat inherited claims as historical until rerun; this is why several matrix rows are `PARTIAL` even though implementation code exists.
4. Avoid schema changes because no new requirement requiring a schema change was supplied and the existing database contract is already integrated.

## 2 December 2026 — verification completion

- `python3 scripts/demo.py setup` berhasil membuat cluster PostgreSQL disposable pada port 55441, migration 001–003, seed referensi, akun, periode, aplikasi dan fixtures sintetis.
- `python3 scripts/demo.py test-db` **PASS**: 76 assertion SQL, migration/seed berulang, rollback/reapply, checksum rejection dan rollback guard pada database scratch terisolasi.
- `RUN_DB_TESTS=1 npm test` **PASS**: seluruh 27 test backend lulus; dua test yang sebelumnya skipped adalah integration test dan sekarang berjalan setelah demo database tersedia.
- API vertical flow **PASS**: register/login, profil, aplikasi, tiga upload, invalid signature ditolak, submit, committee review, approve dokumen, verified, ownership dan anonymous denial.
- Browser smoke/E2E **PASS (smoke)**: landing, dashboard siswa, status siswa, dashboard panitia; empat screenshot aktual ditambahkan di `docs/testing/screenshots/`.
- Dashboard admin **PASS (smoke)**: admin mendapat ringkasan; anonymous mendapat 401.
- Inventaris source dan matriks integrasi ditambahkan di `docs/FEATURE_INVENTORY.md` dan `docs/INTEGRATION_MATRIX.md`.

## Known issues and next actions

- Supply the actual lecturer/team implementation brief, then reconcile RTM-15 and add specific stories/acceptance criteria. Prompt yang tersedia masih placeholder.
- Browser evidence masih smoke/E2E manual terotomasi, bukan suite browser CI yang dipelihara.
- Pertimbangkan code-splitting frontend; warning bundle >500 kB tidak menghalangi build demo.
- Upload belum memiliki antivirus/CDR, kuota disk, dan cleanup orphan transaksional untuk produksi.
- Buat pull request untuk `feature/demo-v1-uts`; branch belum digabung ke main.
