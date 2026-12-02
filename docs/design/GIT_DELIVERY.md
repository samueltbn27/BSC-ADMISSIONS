# Delivery — professional UI/UX

Repository: `samueltbn27/BSC-ADMISSIONS`. Feature: `feature/professional-ui-ux`; intended base: `main`.

- Fetched and verified main `81894a5`, PR #1/#2 merged. No security PR exists; security `727ebe7` is not an ancestor of main.
- Local merge `d73a71f` integrates existing security contributions on top of main without rewriting them.
- Implementation commit `bcca385`: shared design system/shell, real student progress, public/auth/staff/admin UX, native dialogs, lazy routes, Keycloak theme and preservation test.
- Documentation/evidence commit follows; use `git log -1 --oneline` for the actual tip rather than treating a historical hash as current.
- Main is an ancestor of the feature branch at final fetch; no integration conflict is detected against current main. Migrations 001–004 have not been rewritten by the redesign.

## Delivery status

Final push/PR attempt is recorded below after execution. Preflight: CLI OAuth token lacks `workflow`; SSH authentication was tested and rejected (`publickey`), with no loaded agent identity. The branch includes the existing security workflow, so HTTPS push may require the account owner to grant workflow scope. The workflow is preserved rather than removed to make a push succeed.

Prepared PR title: **feat: redesign admissions experience and integrate UTS 2 security**.
Body: `PULL_REQUEST.md`, covering the entire branch against main, including security.
Manual creation URL after a successful push: [Compare main and feature](https://github.com/samueltbn27/BSC-ADMISSIONS/compare/main...feature/professional-ui-ux?expand=1). This is not a created PR URL.

```sh
gh auth refresh -h github.com -s workflow
git push -u origin feature/professional-ui-ux
gh pr list --repo samueltbn27/BSC-ADMISSIONS --head feature/professional-ui-ux --state all
# Only when no matching PR exists:
gh pr create --repo samueltbn27/BSC-ADMISSIONS --base main --head feature/professional-ui-ux \
  --title 'feat: redesign admissions experience and integrate UTS 2 security' \
  --body-file docs/design/PULL_REQUEST.md
```

Do not merge automatically. Review security migrations/privileges, identity linking, crypto/audit behavior, updated UX and evidence together. Run remote quality gates when available; local evidence is not reviewer approval or a completed GitHub Actions run. Existing academic partner/video work remains pending.
