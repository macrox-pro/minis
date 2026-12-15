# ROADMAP

## Completed / In Progress

- **M0 — Project Foundation:** Yarn 4 workspace monorepo, Tailwind CSS v4.3 semantic tokens bridged to `@unibridge/react` + Telegram `ThemeParams` accents, `cn` + `tailwind-variants/lite`, `MinisProvider` + `MinisPortal` + Floating UI root wiring, router-agnostic `NavigationAdapter` + `@macrox-pro/minis/router-tanstack`, Storybook 11, Vite PWA playground, and AI-first Loop+Graph workflow docs.

## Upcoming (Human-Driven, Spec-First)

- **M1+ — UI Components (`packages/minis/src/components/ui/`):** Added strictly one component at a time from explicit user tasks with references using `docs/plans/component-spec-template.md`.
- **Future optional adapters:** Secondary router adapters (e.g. `@macrox-pro/minis/router-react-router`) or interactive gesture transition enhancements (`motion`) only when explicitly requested.
- **Tooling upgrade watch:** Re-enable Storybook 11 default server-side docgen (`features.docgenServer: true`) and remove `react-docgen` once TypeScript `7.1` reaches `latest`.
