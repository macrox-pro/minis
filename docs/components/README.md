# Component Catalog — `@macrox-pro/minis`

Living inventory of the **planned** UI component set for this repository. Source of truth for which components exist in the plan, their roles, peculiarities, and grouping — used to expand later and to ground `docs/plans/ROADMAP.md` plus per-component specs (`docs/plans/component-spec-template.md`).

| Field | Value |
| --- | --- |
| Status | Living draft |
| Location | `docs/components/` (this index + one file per group) |
| Repo reality | `packages/minis/src/components/ui/` stays empty (`.gitkeep` only) until an approved component spec |
| Language | English |

This catalog is **documentation only**. It does not authorize scaffolding components, tokens, or stories. Implementation still requires an approved task/spec and visual references (`AGENTS.md` Stop-and-Ask).

---

## Purpose

1. Name what exists in the **planned** set (not what is shipped in code yet).
2. Group components so ROADMAP and specs stay aligned.
3. Capture role, default element, key props, peculiarities, out of scope, and open questions.
4. Cite verified practices from comparable libraries so agents and humans do not invent APIs.

---

## How this folder is segmented

| Path | Contents |
| --- | --- |
| [`README.md`](./README.md) | General description, naming rules, cross-cutting constraints, group index |
| [`typography.md`](./typography.md) | Typography group: shared base, role components, research, adopted/deferred practices |
| *(future)* `<group>.md` | One file per owner-named group (e.g. forms, overlays) — add only when the owner names the set |

**Rule:** do not invent a new group file until the owner lists its components. Prefer extending an existing group over creating parallel names.

---

## Group index

| Group | Doc | Status | Planned exports (short) |
| --- | --- | --- | --- |
| Typography | [typography.md](./typography.md) | Draft | `Typography`, `LargeTitle`, `Title`, `Headline`, `Subheadline`, `Text`, `Caption` |
| *(other UI groups)* | — | Not started | — |

---

## Naming rules (all groups)

Aligned with `AGENTS.md` Naming and laconic shadcn / Radix / TanStack-style names.

| Rule | Apply |
| --- | --- |
| One noun | `Title`, `Text`, `Caption` — not `TitleText`, `TypographyCaption` |
| No `Minis` prefix on exports | Package import is the namespace |
| Props name the slot / axis | `level`, `Component` — not implementation details |
| Filenames when built | kebab-case under `packages/minis/src/components/ui/` |
| `data-slot` | Required at build time; exact slot strings decided per spec |

Do not rename a published export. Do not add `Helper`, `Manager`, `Utils`, `Data`, or `Info`.

---

## Cross-cutting constraints

- **No premature code.** Catalog entries are contracts for planning, not permission to implement.
- **No invented tokens or visual sizes.** Mark missing values `Open` / `UNVERIFIED` and Stop-and-Ask.
- **Semantics ≠ look.** Prefer a polymorphic `Component` (or equivalent) so visual hierarchy can diverge from the document outline when needed.
- **One group at a time in ROADMAP / specs.** `packages/minis/src/components/ui/` grows only from approved specs.
- **Host-aware Mini Apps.** Prefer system / host fonts and theme tokens over shipping host-brand typefaces without approval.
- **VKUI navigation excluded.** Epic / View / Panel / Root (and similar iOS-copied web navigation shells) are out of scope for Minis; see Typography research notes if VKUI typography is cited.

---

## Research posture

When a group doc cites other libraries:

- Prefer primary sources (official docs or repository source).
- For each adopted practice, record **Source & why for Minis** (or why deferred).
- Never copy external px/pt tables into Minis tokens from the catalog alone.

Primary comparative sources already used for Typography (details in [typography.md](./typography.md)): Telegram UI, Apple HIG, shadcn/ui, Radix Themes, Material 3 / MUI, VKUI (typography only), WeChat Mini Program design guide / WeUI / TDesign, Tailwind Variants + Minis `cn`/`tv`.

---

## How to extend

1. Owner names a new group and its components → add `docs/components/<group>.md` and a row in the group index above.
2. For each component: role, default element, key props, peculiarities, out of scope, open questions, **Source & why**.
3. Mark unknowns `Open` / `UNVERIFIED` — never invent sizes or tokens.
4. When a component ships: note the PR / export path in its group doc and update `docs/llms.txt` in the same implementation task.
5. Keep this README as the only cross-group overview; keep deep research inside the group file.

---

## Related docs

- `AGENTS.md` — hard rules and `yarn verify`
- `docs/plans/ROADMAP.md` — goals
- `PROGRESS.md` — in-flight work
- `docs/plans/component-spec-template.md` — mandatory spec before building a UI component
- `docs/llms.txt` — machine-readable export / docs index
