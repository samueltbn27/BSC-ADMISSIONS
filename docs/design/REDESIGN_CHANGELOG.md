# Professional UI/UX redesign — 2 December 2026

## Integration

- Verified PR #1 and #2 merged; main `81894a5` excludes security `727ebe7`.
- Created `feature/professional-ui-ux` from current main and merged existing security work locally (`d73a71f`). No existing migration changed; no reset of local database, accounts, encryption key or certificates.
- Security remains backend/SQL enforced. No mock responses, new business statuses, public staff registration or API bypass added.

## Structural review

Actual baseline: 29 routes plus staff detail and Keycloak. Replaced academic banners with a modest test notice, introduced shared identity and role-specific white application shell, real student progress and document checklist, factual public content, staff tables and independently paginated audit streams. Removed unsupported fee claims. Native dialogs replace custom overlays for existing confirmation and create/edit forms. Navigation links no longer contain buttons.

## Visual polish

Navy/slate tokens, system font, 44 px controls, quieter borders, open major rows and labelled generated education illustration. Field groups and Indonesian inline errors improve profile/auth forms. File upload errors remain visible alongside notifications. Long identifiers and emails wrap or truncate without exposing credentials. Actual test-period records remain in the database; public displays use academic year/dates rather than the fixture's academic title.

Keycloak theme extends built-in `keycloak` forms on 26.4.7 using CSS and message overrides, without replacing FreeMarker/authentication handlers. Browser review found the initial selectors missed PatternFly `pf-c-*` controls; these were corrected and SSO retested. The launcher changes only realm presentation fields and mounts the theme read-only. A new unit test verifies identity, client and credential preservation plus private file permissions.

## Functional and responsive review

Browser vertical flow uses a newly registered synthetic student, PPLG selection, three real uploads, submit confirmation, committee OIDC login, document approval, verification, provider logout confirmation and student status refresh. Evidence: `browser-flow.json`, `oidc-browser.json`, `screenshots/iteration-2/`.

Profile edit controls now mirror the existing SQL lifecycle lock, while SQL remains authoritative. Submission has explicit confirmation. Route changes return to the top of the page. Routes load lazily; the initial JavaScript bundle dropped from approximately 533 kB to 311 kB (minified). Two dependency annotation warnings remain; the >500 kB bundle warning is resolved.

Visual review found a real progress error: the list endpoint intentionally omits `submitted_at`, so the initial stepper showed Kirim incomplete after verification. The step now reads the authorized application detail timestamp. Summary/detail TypeScript types were separated to match the existing API; no SQL or endpoint contract was changed. All five completed stages are retested on the verified fixture at all four widths. Expired upload sessions now use the same login redirect as other API requests; catalogue retries refetch both dependencies rather than showing a false empty period list.

The initial automated route sweep exceeded the unchanged 300 requests/minute limiter because full page reloads repeatedly fetched all assets. It was stopped and revised to use real in-app navigation and pacing. No rate limiter or security middleware was disabled. Final measurements, keyboard checks and remaining limitations are in `VISUAL_QA_REPORT.md`.

## Deliberate differences from concepts

- Program names, required documents, dates and counts use actual API data, replacing illustrative concept values.
- System font avoids network dependency; no font package was added.
- Requirements precede the detailed timeline so applicants can prepare documents sooner.
- Optional documents remain visible and labelled; the concept's illustrative three-document checklist is not treated as a database seed.
- The existing Keycloak form is restyled rather than rendered as an imitation React login.

No production deployment, official school branding, partner Red/Blue exercise or recorded video completion is claimed.
