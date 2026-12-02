# Implementation Log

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
