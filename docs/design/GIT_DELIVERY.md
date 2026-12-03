# Delivery — professional UI/UX

**Update final release 3 Desember 2026:** OAuth `workflow` sudah diverifikasi, push `feature/professional-ui-ux` berhasil dan [PR #3](https://github.com/samueltbn27/BSC-ADMISSIONS/pull/3) dibuat lalu merged oleh akun `hoesnial` ke main `60053d8`. [Actions run 46880118082](https://github.com/samueltbn27/BSC-ADMISSIONS/actions/runs/46880118082) PASS 3/3 job pada `999e261`. Paket presentasi dilanjutkan dari main melalui branch dokumentasi terpisah; lihat [release status](../presentation/RELEASE_STATUS.md). Catatan BLOCKED di bawah adalah riwayat sebelum scope diperbarui, bukan status terkini.

Repository: `samueltbn27/BSC-ADMISSIONS`. Feature: `feature/professional-ui-ux`; intended base: `main`.

- Fetched and verified main `81894a5`, PR #1/#2 merged. No security PR exists; security `727ebe7` is not an ancestor of main.
- Local merge `d73a71f` integrates existing security contributions on top of main without rewriting them.
- Implementation commit `bcca385`: shared design system/shell, real student progress, public/auth/staff/admin UX, native dialogs, lazy routes, Keycloak theme and preservation test.
- Documentation/evidence commit `507b524` records the redesign, 129 screenshots, sanitized browser results and current demonstration guide. A final delivery-status commit follows; use `git log -1 --oneline` for the actual tip.
- Main is an ancestor of the feature branch at final fetch; no integration conflict is detected against current main. Migrations 001–004 have not been rewritten by the redesign.

## Delivery status

**BLOCKED — remote push / PR creation, 2 December 2026.** The actual `git push -u origin feature/professional-ui-ux` at `507b524` was rejected by GitHub:

> refusing to allow an OAuth App to create or update workflow `.github/workflows/security.yml` without `workflow` scope

CLI authentication is valid for account `hoesnial`, but its OAuth scopes omit `workflow`. SSH was also actually tested and rejected (`publickey`), with no loaded agent identity. The existing security workflow is preserved. No force push, main merge, token disclosure or workflow removal was attempted. A matching PR query returned `[]`; no PR was created. GitHub Actions is **NOT RUN** because the feature ref could not be published.

Local quality gates completed before push. Gitleaks history scan: **41 commits, zero leaks**. Staged text and actual evidence-file scans: zero leaks. One extra base85 binary-diff match was traced to PNG patch encoding and documented in the QA report. Review against main covered the entire integrated security/UI branch (272 changed files at the attempted tip); current main remained an ancestor, with no detected conflict.

The account owner must authorize the workflow scope before the prepared branch can be pushed. After authorization, run the commands below, check again for an existing PR and create one only when absent. The scope requirement comes from GitHub's actual server rejection, not a requested code-review approval.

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
