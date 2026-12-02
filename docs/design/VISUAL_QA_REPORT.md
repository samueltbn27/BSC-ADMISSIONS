# Visual and regression QA — 2 December 2026

## Scope and evidence

Existing local checkout; Express HTTPS 4443, Keycloak 26.4.7 HTTPS 8443, PostgreSQL 18 isolated/local synthetic data. No production database or user data was reset. Browser: ego-browser Chromium. A tab-scoped certificate exception is used for local UI inspection; trust verification is separately performed by the CA-verified HTTPS checks, Node and PostgreSQL connections.

Baseline: 32 captures in `screenshots/before/` (30 application routes including home, staff detail, and Keycloak). Structural review: `screenshots/iteration-1/`. Visual/functional polish: `screenshots/iteration-2/`. Final responsive and interaction evidence: `screenshots/after/`. Earlier screenshots intentionally show the earlier interface and fixture state; they are not claims about the final build.

## Results

| Gate | Actual result | Evidence and limit |
|---|---|---|
| Frontend build | PASS | TypeScript + Vite; initial bundle ~311 kB, dependency annotation warnings remain |
| Backend build | PASS | Existing TypeScript backend; no backend auth/policy/crypto change |
| Backend tests | PASS — 44/44, 10 files, no skipped | DB + security suites enabled; ownership, lifecycle, encrypted upload/download, audit failure and session controls |
| PostgreSQL | PASS — 84 assertions | `scripts/demo.py test-db`: unique scratch DB, migration 001–004, repeat/concurrent migration, seed, rollback/reapply/checksum guards; original demo preserved |
| Python | PASS — 5/5 | Prior four plus new theme/identity/credential preservation and permissions test |
| HTTPS bounded checks | PASS — 9/9 | Local CA verified; `scripts/security_baseline.py`, not an external penetration test |
| Browser business flow | PASS | `browser-flow.json`; actual registration → profile → PPLG → 3 files → submit → committee approval → verified student status |
| SSO and provider logout | PASS — all 3 roles | `oidc-browser.json`; existing issuer/subject mapping and actual Keycloak form; logout confirmation retained |
| Responsive route sweep | PASS — 132 page/viewport checks | `responsive-browser.json`: 33 routes × 390/768/1024/1440; zero page overflow, missing input labels/alt, nested link/buttons, small active buttons or runtime/console errors in this sweep |
| Targeted accessibility/negative checks | PASS — 17 checks | `accessibility-browser.json`: focus/Escape, reduced motion, inline validation, invalid login/file, expired upload session, wrong role, verified progress and Keycloak at four widths |
| Rendered text contrast sample | PASS — 541 samples | Seven actual views: public home, login, student/committee/admin dashboard, admin audit, Keycloak; normal text ≥4.5:1 or large text ≥3:1; disabled/transparent text excluded |
| SAST custom gate | PASS | 4 repository rules, 94 source targets, zero findings; scoped scanner, not proof of absence of vulnerabilities |
| Bandit high severity gate | PASS | 0 high; 29 low and 14 medium remain visible in scanner metrics and require the existing triage context |
| Dependency audit | PASS | Backend/frontend each 0 reported vulnerabilities at this execution |
| Staged secret scan | PASS for text/files; binary-diff false positive triaged | Text diff and actual evidence files: zero leaks. An extra scan of Git's base85 PNG patch encoding matched the Sourcegraph-token rule inside `panitia-dashboard-390.png`; this is encoded image patch data, not a credential. No scanner rule or workflow was weakened. Private config/realm/keys/accounts excluded |
| Git history secret scan | PASS | Gitleaks: 41 commits, zero leaks; redacted private log `.local/design/secrets-history.log` |
| Remote publication / CI | BLOCKED / NOT RUN | GitHub rejected workflow-file push without OAuth `workflow` scope; no PR or remote Actions PASS claimed |

Logs retained privately under `.local/design/` to avoid committing raw environment details. Machine-readable browser evidence is sanitized and versioned here. GitHub workflow status is recorded separately in `GIT_DELIVERY.md`; local tests are not a GitHub Actions PASS.

## Three review iterations and corrections

1. **Structure:** replaced public/auth/app shell and task hierarchy; opened real public, student, committee and administrator pages. White rail and focused next action replace generic statistics/cards.
2. **Polish:** inspected screenshots and corrected Keycloak PatternFly control selectors, wrapping, spacing, semantic links and mobile pagination. Added native confirmations and clear upload/field feedback. Replaced unsupported public claims with factual portal guidance.
3. **Function/responsive:** 132 final layout checks; actual vertical registration/verification and SSO. Visual review exposed an incorrect submitted stage caused by reading a list DTO without its timestamp; corrected to the real detail DTO and retested all four dashboard widths. Native dialog keyboard, error and session checks are separately recorded in `accessibility-browser.json`.

The first rapid route sweep hit the unchanged global request limiter and was not counted as a PASS. The completed sweep uses actual SPA navigation and pacing. A later repeated negative-login sweep hit the authentication limit; it is repeated after the server's window without disabling controls. These are local QA traffic constraints, not changes to policy. Browser automation selector ambiguities were resolved using unique document input labels.

## Concept-to-implementation comparison

Both the ImageGen concept and actual browser screenshot were inspected. Five concrete checks:

| Concept anchor | Implemented browser result | Decision |
|---|---|---|
| White two-column hero, large navy title | Same hierarchy and title; narrower content measure and 68 px desktop heading | Matched with more whitespace for actual copy |
| B monogram and compact school identity | Code-native B monogram and school subtitle | Matched; explicitly temporary identity |
| Education still life at right | Generated book/notebook illustration, labelled below the image | Matched context; no school photograph claim |
| Navy information strip | Actual academic year, open/close dates and availability | Replaced illustrative copy with API data |
| Open numbered major rows | Five live majors, API order/code/name, thin separators | Matched; seed names and ordering preserved |

Copy fidelity: Penerimaan Murid Baru, supporting paragraph, Mulai Pendaftaran, Lihat Alur Pendaftaran and Ilustrasi pembelajaran are retained. Intentional differences: factual seed names/order, actual document requirements, no invented metrics/fees/official contact, test notice, requirements before detailed timeline, system font and existing native Keycloak form. No unresolved decorative mismatch blocks the demonstrated workflow.

## Accessibility boundary and known issues

Targeted checks cover semantic headings, labels, alt, 44 px active button height, keyboard dialog focus/Escape/restoration, reduced motion, field errors, wrong-role page, expired upload session and sampled rendered text contrast. This is **PARTIAL** coverage of WCAG 2.2 AA; no full screen-reader audit, cross-browser certification or accessibility conformance claim is made.

Operational limits: dashboard aggregates are capped at 100 latest rows and labelled; staff management is limited to existing committee account capabilities; new public accounts do not automatically receive a Keycloak identity; development H2 provider, memory sessions, local encryption key/storage, no antivirus/CDR and no independently exported audit remain production limitations. No official deployment, external Red/Blue exercise, reviewer approval or completed video is claimed.
