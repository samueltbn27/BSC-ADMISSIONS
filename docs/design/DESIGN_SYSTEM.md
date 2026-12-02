# BSC Admissions — Design system

Direction: an institutional admissions portal, with a quiet white workspace, navy actions, open editorial sections and a visible next step. The B monogram is a temporary product identity, not an official school logo. System UI is used instead of a network font so the portal works offline; Lucide remains the only icon family.

## Tokens

Source: `frontend/src/index.css` and `frontend/tailwind.config.ts`. Navy `#16324f`, action blue `#315fa8`, pale blue `#edf3fa`, canvas `#f5f6f8`, white paper, dark slate `#182b40`, supporting slate `#536477`, border `#dce2e8`. Semantic green, amber and red accompany text labels. Spacing follows a 4 px grid; controls are at least 44 px high; radius 8 px; restrained panel shadow. Public content max 1200 px, workspace max 1280 px, sidebar 248 px. Breakpoints: 640, 768, 1024 and 1280 px.

Hero 40–68 px, page heading 28–36 px, section heading 24–36 px, body 16 px, supporting/table 14 px, metadata 12 px. Forms retain 16 px fields on mobile. Visible 3 px focus outline; reduced motion disables animation. Native dialogs provide focus containment, Escape and focus restoration; native disclosures provide accessible FAQ. Tables scroll inside their own region on narrow screens.

## Components and content

One primary action per task; outline actions for alternatives; destructive actions require confirmation. Loading, retry, empty and success states are explicit. Student progress derives from profile, current application, required documents and backend status, never a fabricated percentage. Staff tables retain server search, filters and pagination. Authorization remains on the server.

`VITE_APP_ENV` defaults to `test`, including compiled local builds; only explicitly configured `production` hides the test notice. Academic descriptions remain in project documentation. Periods can be displayed by academic year/dates while database records remain intact. Public copy makes no claims about fees, accreditation, address or official operating status.

## Design evidence

ImageGen concepts in `concepts/` cover public sections, authentication, student and staff workspaces. The generated still life is an illustration, not a photograph of the school. Counts, document names and dates in concepts must be replaced by API values.

Applied: design-engineering-workflow, tactile-design, official OpenAI frontend-app-builder, ImageGen and ego-browser. Mobbin research was attempted but unavailable due to a paid-plan restriction; no Mobbin findings are claimed. No external Paper/Figma document was edited. Existing primitives plus native HTML were retained rather than adding Radix/shadcn dependencies.

Official builder instructions reviewed: [OpenAI frontend-app-builder](https://github.com/openai/plugins/blob/main/plugins/build-web-apps/skills/frontend-app-builder/SKILL.md). Installed workflow sources: `/Users/hoesnicodes/.agents/skills/design-engineering-workflow/SKILL.md`, `/Users/hoesnicodes/.agents/skills/tactile-design/SKILL.md`, `/Users/hoesnicodes/.agents/skills/ego-browser/SKILL.md`, and `/Users/hoesnicodes/.codex/skills/.system/imagegen/SKILL.md`. Product UI Design, UI/UX Pro Max, Impeccable and Revero were not available in the session catalog. Paper tools were available but no intended document was supplied; no external document was modified. Figma was not connected. No plugin or remote script was installed. Source formatting uses Prettier already installed in the local VS Code extension.
