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

## Known issues and next actions

- Supply the actual lecturer/team implementation brief, then reconcile RTM-15 and add specific stories/acceptance criteria.
- Run `python3 scripts/demo.py setup` and `python3 scripts/demo.py test-db` on a machine with PostgreSQL 18 before claiming DB acceptance.
- Run browser E2E for registration → profile → application → upload → submit → committee verification.
- Consider code-splitting the frontend bundle before production use.
- Create a pull request for `feature/demo-v1-uts`; no PR currently exists for this branch.

