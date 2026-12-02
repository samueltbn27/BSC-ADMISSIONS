# Initial UI/UX audit — 2 December 2026

## Repository verification

PR #1 and #2 are merged. Remote main is `81894a5`; it does not contain security commit `727ebe7`. Branch `feature/professional-ui-ux` starts from current main and integrates the existing local security branch in merge `d73a71f`. Migrations 001–004 and local database, certificates, encryption key and accounts are preserved. The resulting PR includes security as well as redesign; security was not already merged.

## Browser baseline

29 public, student, committee and admin routes were opened against the running HTTPS application and real PostgreSQL; Keycloak login was also captured. Evidence: `screenshots/before/`. A local browser certificate exception is used for UI inspection; separate CLI checks verify TLS trust. Accounts and screenshots use synthetic data.

| Area | Observed issue | Decision |
|---|---|---|
| Public shell | Academic banner; nested links/buttons; generic footer | Quiet environment notice, semantic links, restrained identity |
| Landing | Oversized blue section, decorative cards, repeated labels | White editorial hero, labelled illustration, open major rows, live admission data |
| Content | Unsupported free-fee FAQ claim; developer wording | Remove unsupported claims; explain existing flows |
| Auth | Weak hierarchy, password visibility absent, toast-only errors | Shared composition, inline errors, accessible fields |
| Keycloak | Default login | Extend existing Keycloak theme without replacing protocol/forms |
| Student | Generic statistics precede tasks; oversized empty state | Actual progress, next action, document checklist |
| Forms | Flat grouping and inconsistent guidance | Logical groups, Indonesian copy, clear save feedback |
| Staff | Repeated icons, long numbers, pagination within table | Distinct navigation and readable dense tables |
| Admin | Generic cards, raw audit presentation | Operational summary and structured actual events |
| Mobile/dialogs | Custom overlay lacks focus handling | Native dialog, responsive shell, 44 px controls |

Follow-up evidence is recorded in `VISUAL_QA_REPORT.md`; observations are not a WCAG certification.
