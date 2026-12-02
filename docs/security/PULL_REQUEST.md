# PR title

feat(security): implement UTS 2 security controls and verification

# PR body

## Problem and result

The existing PPDB Demo V1 provides the applicant-to-committee workflow but lacks the complete UTS 2 security demonstration. This incremental sprint adds standards-based SSO, explicit resource policies, TLS and encrypted documents, and backend security audit events while preserving the existing database work and application contracts.

## Integration dependency

- **Base: `feature/demo-v1-uts`**, compare `feature/uts2-security`.
- Stacked on [Demo V1 PR #2](https://github.com/samueltbn27/BSC-ADMISSIONS/pull/2), OPEN/unmerged when checked on 2 December 2026. Database PR #1 is merged.
- Review security changes against the Demo V1 base. After #2 merges, maintainers should retarget/reconcile this PR with main and rerun checks. No automatic merge or force push.
- Additive migration 004 and privilege bootstrap update; migrations 001–003 are preserved. Offline encryption requires the backend stopped. Do not discard the generated document key while ciphertext is needed.

## Implemented behavior

- STRIDE context/level1/trust boundary diagrams, threat-to-control mapping and consistent likelihood × impact risk register.
- Central default-deny RBAC/ABAC for owner, role and registration state, with existing PostgreSQL authorization repeated transactionally.
- Keycloak 26.4.7 local identity provider; openid-client code flow with PKCE S256, state, nonce, issuer/audience/expiration/JWKS signature validation. Explicit issuer+subject links resolve active database users; token role/email cannot promote or auto-link accounts.
- Existing Argon2id login remains available. SSO creates an opaque Secure/HttpOnly session; logout deletes the app session and follows provider end-session.
- HTTPS app/provider and CA-verified PostgreSQL TLS. Private PDF/JPEG/PNG uploads are AES-256-GCM envelopes, bound to storage object keys and only decrypted after authorization. Key/config failures are rejected.
- Append-only backend security events with minimized metadata and correlation IDs, admin-only paginated API/viewer, and fail-closed audit response behavior. Existing transactional business audit is retained.
- Python setup/secret-file hardening, bounded localhost DAST runner, pinned scanner tooling/config and GitHub Actions quality gate definition.
- Master guide, traceability, findings/remediation, assessment/RoE and sixteen-segment recording package.

## Actual verification

- Backend: **44/44 tests**, 10 files, DB and security opt-in suites enabled; includes old regression tests, policy, protocol negative tests, encrypted upload/download, full registration/verification, role/ownership/state denial and audit failure closure.
- PostgreSQL: **84 assertions**, isolated migration/seed/concurrency/rollback/checksum guard checks.
- CI provisioning parity: fresh isolated PostgreSQL 18 cluster and separate archived checkout, database test runner + `ci_security_database.py` bootstrap + all 44 backend tests pass. This remains a local parity run, not GitHub Actions evidence.
- Python: **4/4 tests**. Backend typecheck/build and frontend tsc/Vite build pass.
- Browser: actual Keycloak login for applicant/committee/admin, routing, staff-access denial, app/provider logout and live admin audit rendering. Local smoke, not maintained browser CI. Automated tab used local certificate exception; CLI/Node/PG verify CA.
- Semgrep 1.187.0: four custom rules clean; community retest 231 rules / 90 targets, zero findings/parse errors after remediation/targeted binary-response triage.
- npm audit: zero reported vulnerabilities in both workspaces at scan time. Gitleaks source/history scans clean at recorded snapshot.
- Bandit 1.9.4: zero high, 14 medium and 29 low findings retained with triage; high-only gate passes. This is not a zero-findings scan.
- Local custom HTTPS DAST: **9/9** bounded checks with certificate validation. Not ZAP/full pentest.
- **Remote workflow has not run**: initial push rejected because the current GitHub CLI OAuth token lacks `workflow` scope. Do not claim GitHub Actions PASS from local tests or YAML.

Details: `docs/security/SECURITY_TEST_RESULTS.md`, safe actual output `docs/security/evidence/local-verification.json`.

## Demonstration screenshots

Actual synthetic-data artifacts in `docs/security/evidence/`: `oidc-login.png`, `oidc-student.png`, `oidc-committee.png`, `oidc-admin.png`, `audit-trail.png`. No password, raw token or private key is included. Review the files in the branch after push.

## Run locally

```sh
npm --prefix backend ci
npm --prefix frontend ci
# Only if the disposable demo does not exist:
python3 scripts/demo.py setup
# Stop existing backend before offline conversion:
python3 scripts/security_demo.py setup
npm --prefix backend run build
npm --prefix frontend run build
# Terminal A:
python3 scripts/security_demo.py idp
# Terminal B, after realm import:
python3 scripts/security_demo.py start
```

Trust only the local CA for manual browser demo; open https://localhost:4443/login. Obtain random credentials privately from `.local/demo/accounts.json` (0600), never from Git. See `docs/security/UTS2_SECURITY_MASTER_GUIDE.md` for startup/reset/key lifecycle and `DEMO_SECURITY_GUIDE.md` for the click sequence.

## Known limits and review focus

Academic prototype, not production-ready: memory sessions/pending flows, development Keycloak/H2/container configuration, locally stored key without KMS/automatic rotation, no AV/CDR, no independent immutable audit sink, no full backup/restore/load/pentest/production deployment verification. PII columns and backups are not claimed encrypted. Supplementary audit and business write are not one distributed transaction; a 503 can follow a committed business mutation. Frontend bundle/Zod warnings persist.

Please review identity provisioning, policy/SQL consistency, migration privileges, audit metadata/failure semantics, key handling and pipeline provisioning. No independent reviewer approval is implied.

External Red/Blue Team collaboration and actual video recording remain **PENDING EXTERNAL EXECUTION**; only the authorized local developer tests have run. Original lecturer DOCX was not attached; mapping uses the supplied written requirements.
