## Summary

Finalize the UTS 2 presentation evidence after security/UI PR #3 was merged. Add a source-based Indonesian walkthrough for the four security elements, actor/DFD/flow diagrams, operator quickstart, lecturer-requirements matrix and controlled collaboration forms. No application feature, database migration, key, account or runtime configuration is changed.

Curate 12 unique screenshots from the existing 129 and one actual GitHub Actions success capture. Include source hashes, actual HTTPS results and sanitized CI metadata/log extracts. Distinguish UI evidence from backend/SQL enforcement, baseline results from current-head CI and local remediation from pending partner execution. The available official DOCX was inspected/rendered; its filename differs by the `(1)` suffix, which is explicitly documented.

## Validation and review

- Security/UI baseline run [46880118082](https://github.com/samueltbn27/BSC-ADMISSIONS/actions/runs/46880118082), SHA `999e261`: all three jobs PASS; full database job 44 backend tests/no skipped and 84 SQL assertions; Python 5, builds, SAST/SCA/secrets.
- Local release HTTPS smoke: 9/9 with CA verified. Existing browser evidence is reused with provenance, not claimed as rerun.
- Selected images visually reviewed for synthetic content and absence of credentials; manifest/link/diff/secret checks are performed before publishing.
- Current-head CI is shown in PR checks; baseline PASS is not substituted for an uncompleted run. Independent review remains for the team.

Entry point: `docs/presentation/README.md`. Red/Blue collaboration, permission, assessment sessions and actual video remain **PENDING EXTERNAL EXECUTION**. No automatic merge or production-ready claim.
