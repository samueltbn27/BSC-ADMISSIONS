## Summary

Provide a consistent admissions experience from public information through student submission, committee verification and administrator activity review. This branch also integrates the existing UTS 2 security work, which is not in main after Demo V1 PR #2 was merged. Database contributions and migration history are preserved.

## Product changes

- Navy/slate design tokens, temporary B identity, responsive public/app shell, role-specific navigation, accessible native dialogs and 44 px controls.
- Factual public home, actual periods/programs/document requirements, seven-stage process and FAQ without unsupported fee or school claims. Generated education still life is labelled as illustration.
- Shared local/SSO login experience and Keycloak 26.4.7 CSS/message theme extending native forms. No fake SSO or replacement protocol.
- Student dashboard shows actual profile/application/document progress and next action. Typed summary/detail contracts match existing API. Profile editing mirrors SQL lifecycle locks; submission requires confirmation; invalid/expired uploads show clear feedback.
- Staff search/filter/paginated tables, real document decisions and history. Administrator audit shows timestamp, actor/role, action, resource, result and correlation ID with separate pagination for security/business events.
- Lazy page loading reduces the initial minified JS bundle from ~533 kB to ~311 kB. Local assets/system font support offline recording.

## Business and security integration

React → Express session/policy → PostgreSQL functions: registration, profile save, period/program selection, encrypted private upload, submit, committee review/verification/correction and student status. Existing SQL remains authoritative. No browser PostgreSQL access, mock success or new workflow statuses.

Integrated security includes STRIDE/risk documentation, Argon2id login, secure sessions, central RBAC/ownership/status ABAC, actual Keycloak authorization code + PKCE/state/nonce/JWKS validation, explicit issuer/subject linking, AES-256-GCM documents, HTTPS/PostgreSQL CA verification and append-only security audit. Provider token roles do not promote business privileges. Public registration cannot create staff/admin accounts.

## Actual validation — 2 December 2026

- Backend build and 44/44 tests, no skipped tests, with PostgreSQL/security integration enabled.
- Fresh isolated migration/seed/rollback/checksum/concurrency checks: 84 SQL assertions.
- Python: 5/5, including new theme identity/credential preservation check.
- CA-verified bounded HTTPS smoke: 9/9.
- Actual browser register → profile → PPLG → 3 uploads → submit → committee OIDC → approve documents → verify → student status. SSO/logout checked for all three roles.
- 33 routes × four widths (390/768/1024/1440): 132 checks, no page overflow, missing labels/alt, nested controls, undersized active buttons or runtime/console errors in the completed sweep.
- 17 targeted keyboard/validation/session/role/progress/Keycloak checks; 541 rendered-text contrast samples on seven views. This is targeted coverage, not full WCAG certification.
- Custom Semgrep: zero findings; Bandit high severity: zero (29 low/14 medium remain triaged); dependency audits: zero reported vulnerabilities. Gitleaks: staged text, actual evidence files and 41-commit history show zero leaks. An extra base85 PNG-patch match was triaged as image encoding; details remain in the QA report.

Release update: OAuth `workflow` scope was verified and publication succeeded at `999e261`. PR #3 was created from this description and then merged by `hoesnial` into main `60053d8`; the actual implementation CI passed all three jobs. The earlier permission rejection is historical. Presentation documentation continues on a separate branch after that merge; see `docs/presentation/RELEASE_STATUS.md` for provenance and current checks. This file preserves the full security/UI PR scope, not the scope of the later documentation-only PR.

Detailed evidence: [visual QA report](docs/design/VISUAL_QA_REPORT.md), machine-readable browser records and structured screenshots in `docs/design/`. Earlier rapid sweeps hit unchanged rate limits; final sweeps were paced, without disabling security controls.

## Screenshots

Before and after use synthetic data; no passwords, tokens, private keys or actual student information.

| Before | After |
|---|---|
| ![Public before](https://raw.githubusercontent.com/samueltbn27/BSC-ADMISSIONS/feature/professional-ui-ux/docs/design/screenshots/before/public-home.png) | ![Public after](https://raw.githubusercontent.com/samueltbn27/BSC-ADMISSIONS/feature/professional-ui-ux/docs/design/screenshots/after/public-home-1440.png) |
| ![Student before](https://raw.githubusercontent.com/samueltbn27/BSC-ADMISSIONS/feature/professional-ui-ux/docs/design/screenshots/before/siswa-dashboard.png) | ![Student after](https://raw.githubusercontent.com/samueltbn27/BSC-ADMISSIONS/feature/professional-ui-ux/docs/design/screenshots/after/siswa-empty-dashboard-1440.png) |

Mobile, Keycloak, staff and admin screenshots are included in the same evidence folder.

## Running locally

For an already configured local demo: `npm --prefix backend ci`, `npm --prefix frontend ci`, build both packages, then `python3 scripts/security_demo.py idp` in one terminal and `python3 scripts/security_demo.py start` in another. Open **https://localhost:4443**. Keep the existing database, private realm, certificates and document key. No reset is needed for the redesign. Fresh setup and private account instructions: `docs/design/FINAL_DEMO_GUIDE.md` and security master guide. Never commit or record local credentials.

## Known issues and production boundary

Dashboard aggregates are capped at 100 latest rows and labelled; existing staff management lists committee accounts; newly registered users need explicit operator-managed SSO mapping. Two Zod dependency annotation warnings remain. Keycloak uses disposable development H2, sessions are in memory, uploads lack antivirus/CDR, audit is not independently exported and production deployment/backup/key rotation have not been validated. Browser certificate exceptions are not evidence of trusted browser TLS. Partner Red/Blue work and actual video delivery remain pending external execution.

No force push, automatic merge, official school deployment or production-ready claim. Reviewer should inspect security and UI together and run remote CI before integration.
