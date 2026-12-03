# Requirements Traceability Matrix

## Final release — 3 December 2026

Security/redesign sudah dipush dan merged melalui PR #3 ke main `60053d8`; workflow pada `999e261` PASS 3/3 job. Catatan remote BLOCKED pada matriks sebelumnya adalah riwayat sebelum scope `workflow` disetujui. [Matriks soal yang telah diperiksa](presentation/UTS_REQUIREMENTS_MATRIX.md) dan [release status](presentation/RELEASE_STATUS.md) menjadi status terkini; paket presentasi dikirim melalui branch dokumentasi terpisah dari main. Review independen, kegiatan mitra dan video tidak dinyatakan selesai tanpa bukti.

## Post-merge professional UI/UX — 2 December 2026

Source: the user's post-merge/redesign brief. The earlier scope notes and matrices below are historical; the current brief is available and implemented. Security source/acceptance criteria remain in the security backlog. Current evidence: [visual/regression QA](design/VISUAL_QA_REPORT.md), [change log](design/REDESIGN_CHANGELOG.md), [Git delivery](design/GIT_DELIVERY.md).

| ID | Requirement / affected files | Acceptance criteria and scenario | Implementation | Actual evidence |
|---|---|---|---|---|
| UI-01 | Preserve post-merge work; Git/migrations | Verify PRs/ancestry; retain migrations 001–004 and private local state | PASS | PR #1/#2 merged; main `81894a5`; security integrated locally in `d73a71f`, no migration rewrite |
| UI-02 | Audit/direction; `docs/design/`, tokens/components | Actual baseline and three browser iterations; consistent institutional design | PASS | Before/iteration-1/iteration-2/after captures; audit, design system and change log |
| UI-03 | Public pages/layout | Factual API periods/majors/requirements, clear CTAs and seven stages; modest test notice | PASS | 11 public routes in responsive sweep; actual home screenshots |
| UI-04 | Auth/Keycloak; auth pages, theme, launcher | Native OIDC preserved; three roles can SSO/logout; theme keeps credentials/identities | PASS | `oidc-browser.json`, real committee login in business flow, Python 5/5 |
| UI-05 | Student pages/DTOs | Profile, program, upload, submit and progress follow real backend data | PASS | `browser-flow.json`; new synthetic student verified; all five stages at four widths |
| UI-06 | Committee pages/shared table/detail | Search/filter/page, inspect docs and perform authorized review | PASS | Real document approvals and verified transition; committee responsive captures |
| UI-07 | Admin pages/audit | Actual data, actor/role/time/action/resource/result/correlation, independent pagination | PASS | Admin and audit screenshots; responsive/contrast records |
| UI-08 | Accessibility/responsive; shell/primitives/forms | Four widths; labels/focus/Escape/errors/reduced motion; contrast samples | PARTIAL — targeted checks pass | 132 layout checks, 17 interaction checks, 541 text samples; full screen-reader/cross-browser WCAG audit not run |
| UI-09 | Preserve security/contracts | Builds and regression pass against real isolated PostgreSQL and TLS | PASS for tested scope | 44 backend, 84 SQL, 5 Python, 9 HTTPS; scanner limits in QA report |
| UI-10 | Evidence/delivery | Versioned screenshots/guides, structured commits, push and PR without auto-merge | PARTIAL / remote BLOCKED | Local implementation/evidence complete; actual push rejected for missing OAuth `workflow` scope. PR body prepared; no PR/CI/reviewer approval claimed |

The task does not declare an official deployment, full WCAG conformance, external Red/Blue execution or completed recording.

## UTS 2 security sprint — 2 December 2026

Instruksi security sprint kini tersedia melalui brief tertulis pengguna. RTM-15 di bawah adalah status historis Demo V1; kebutuhan baru dipetakan pada [security sprint backlog/traceability](security/SPRINT_BACKLOG.md), dengan source, acceptance criteria, expected/actual, evidence dan status eksternal terpisah. Mulai dari [master guide](security/UTS2_SECURITY_MASTER_GUIDE.md). Berkas asli DOCX belum dilampirkan, sehingga tidak diklaim telah diperiksa.

## Scope note

The lecturer/team implementation brief in the continuation request is still a placeholder (`TEMPELKAN INSTRUKSI ...`). This matrix therefore maps the requirements that are explicit in the repository brief and the accepted Demo V1 scope. Rows that require a specific lecturer backlog are marked `BLOCKED — source requirement missing`; no extra product behavior is invented.

| ID | Requirement | Affected component/files | Acceptance criteria | Test scenario | Status | Evidence |
|---|---|---|---|---|---|---|
| RTM-01 | Audit and preserve existing work | Git history, `database/migrations/`, `docs/database/` | Husni migrations and existing contracts remain available; no destructive reset | Compare branch history and migration files | PASS | `git log`; migrations 001–003 present |
| RTM-02 | Public PPDB landing page | `frontend/src/pages/public/home.tsx`, public layout | Hero, jurusan, steps, requirements, CTA and demo disclosure render | Frontend production build | PASS | `npm run build` frontend |
| RTM-03 | Applicant registration/login/logout | `backend/src/modules/auth/`, `session/store.ts`, auth pages | Applicant can register; login creates session; logout ends it; staff roles are not public-registerable | Unit/API auth tests | PASS | Backend test suite: 25 passed |
| RTM-04 | Applicant profile and draft | `profile.routes.ts`, `siswa/biodata.tsx` | Server validates and persists schema-backed fields; draft is editable | Valid and invalid profile payloads | PASS | `backend/tests/security.test.ts`; DB contract |
| RTM-05 | Catalog-backed major selection | `catalog.routes.ts`, application pages, `database/seeds/reference.sql` | Five seeded majors are read from catalog; one application per applicant/period | Duplicate application and catalog scenarios | PASS | API catalog + application flow; isolated DB suite 76 assertions |
| RTM-06 | Document upload and private download | `documents.routes.ts`, `utils/files.ts`, `seed-demo.ts` | PDF/JPEG/PNG content, extension, MIME and size are checked; storage is outside public assets; ownership is checked | Valid upload, fake signature, oversized file, cross-user download | PASS for Demo V1 | API flow: 3 valid uploads 201, fake signature 400; production antivirus/CDR remains out of scope |
| RTM-07 | Applicant submit and status history | `applications.routes.ts`, migration 002, student status page | Applicant submits only when requirements are satisfied; history is visible | Submit incomplete/complete application | PASS | API submitted → under_review → verified and browser status screenshot |
| RTM-08 | Committee review/correction/verification | `verification.routes.ts`, `staff-detail.tsx`, committee pages | Committee can inspect authorized application, request correction, approve documents, and transition status | Wrong role, wrong owner, invalid transition | PASS | Existing security tests; backend test suite |
| RTM-09 | Admin overview | `dashboard.routes.ts`, admin pages, migration 003 | Admin-only summary and catalog/period views are available | Applicant/committee access denied | PASS | Existing RBAC tests and routes |
| RTM-10 | K1 authentication security | Argon2id utility, auth service, session middleware, rate limit | No plaintext password; session only after login; inactive/password-changed accounts are rejected | Wrong password, duplicate email, inactive account, logout | PASS | `backend/tests/auth.test.ts`, `session.test.ts` |
| RTM-11 | K2 RBAC and ownership | `middlewares/auth.ts`, SQL SECURITY DEFINER functions | Role and ownership enforced server-side; actor comes from session | Unauthenticated, wrong role, cross-applicant object access | PASS | `backend/tests/security.test.ts`; SQL integrity fixture |
| RTM-12 | K3 validation and safe errors | Zod schemas, `error.ts`, parameterized DB calls | Invalid input is rejected; SQL details/hashes are not returned | Invalid profile, SQL-like payload, DB error redaction | PASS | Security tests and `scripts/test_database.py` tooling tests |
| RTM-13 | Resettable synthetic demo | `scripts/demo.py`, `backend/scripts/seed-demo.ts`, `.gitignore` | Setup/reset creates only local demo DB, random credentials and synthetic files | Setup/reset on disposable local cluster | PASS for setup/bootstrap; reset not rerun | `setup` and `test-db` pass; reset remains a documented operator action not rerun while server active |
| RTM-14 | Documentation and recording guide | `README.md`, `docs/DEMO_V1_GUIDE.md`, `docs/demo/`, `docs/FEATURE_INVENTORY.md`, `docs/INTEGRATION_MATRIX.md` | Setup, accounts, click path, troubleshooting, limitations and actual test results are documented | Reviewer follows guide from a clean checkout | PASS for documentation | Guide, inventory, matrix, test report, and four screenshot artifacts present; no clean-machine rehearsal |
| RTM-15 | Lecturer/team implementation brief | TBD | Acceptance criteria and test evidence must be supplied by the team | Reconcile this matrix with supplied backlog | BLOCKED | Source requirement is still a placeholder in the request |

## Evidence key

`PASS` means the named evidence was actually run or inspected. `PARTIAL` means code/documentation exists but the acceptance path still needs a database/browser/infrastructure run. `BLOCKED` means the requirement cannot be derived safely from the placeholder brief.
