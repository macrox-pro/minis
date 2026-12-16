# Component Catalog — `@macrox-pro/minis`

Living **analytics and working inventory** of the planned UI surface for this repository. It collects candidate groups and roles, comparative research, peculiarities, and open questions so the owner can **make decisions** — it is not a locked API contract and not permission to implement.

| Field             | Value                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------- |
| Status            | Living draft (decision input)                                                                      |
| Location          | `docs/components/` (this index + one file per group)                                               |
| Repo reality      | `packages/minis/src/components/ui/` stays empty (`.gitkeep` only) until an approved component spec |
| Language          | English                                                                                            |
| Binding decisions | Approved component specs / task files + owner Approval Gate — **not** this catalog alone           |

---

## What this is (and is not)

**Is:**

1. Comparative analytics across similar libraries (with citations).
2. A grouped sketch of candidate components (roles, likely props, defaults under discussion).
3. A place to record recommendations, deferrals, exclusions, and open questions.
4. Input for later `ROADMAP` goals and `docs/plans/component-spec-template.md` specs.

**Is not:**

- A frozen public API or “ship this as written.”
- Authorization to scaffold components, tokens, variants, or stories.
- A substitute for visual references or the Approval Gate (`AGENTS.md` Stop-and-Ask).

Agents and humans must treat “Adopt / recommend” rows here as **proposals for the owner**, not as completed product decisions. After a decision, update the relevant group file to mark status (e.g. proposed → decided → specified → shipped) so the analytics stay honest.

---

## How this folder is segmented

| Path                               | Contents                                                               |
| ---------------------------------- | ---------------------------------------------------------------------- |
| [`README.md`](./README.md)         | General description, posture, naming heuristics, group index           |
| [`typography.md`](./typography.md) | Typography group analytics: candidates, research, recommendations      |
| _(future)_ `<group>.md`            | One file per owner-named group — add only when the owner lists the set |

**Rule:** do not invent a new group file until the owner names its components. Prefer extending an existing group over creating parallel names.

---

## Group index

| Group               | Doc                              | Status          | Candidate exports (short)                                                         |
| ------------------- | -------------------------------- | --------------- | --------------------------------------------------------------------------------- |
| Typography          | [typography.md](./typography.md) | Analytics draft | `Typography`, `LargeTitle`, `Title`, `Headline`, `Subheadline`, `Text`, `Caption` |
| _(other UI groups)_ | —                                | Not started     | —                                                                                 |

---

## Naming heuristics (all groups)

Aligned with `AGENTS.md` Naming and laconic shadcn / Radix / TanStack-style names. These are **defaults for discussion**, not final export locks until a spec is approved.

| Heuristic                    | Apply                                                                |
| ---------------------------- | -------------------------------------------------------------------- |
| One noun                     | `Title`, `Text`, `Caption` — not `TitleText`, `TypographyCaption`    |
| No `Minis` prefix on exports | Package import is the namespace                                      |
| Props name the slot / axis   | `level`, `Component` — not implementation details                    |
| Filenames when built         | kebab-case under `packages/minis/src/components/ui/`                 |
| `data-slot`                  | Required at build time; exact slot strings decided per approved spec |

Do not rename a **published** export. Do not add `Helper`, `Manager`, `Utils`, `Data`, or `Info`.

---

## Cross-cutting constraints (for analysis and later specs)

- **No premature code.** Catalog text never authorizes implementation by itself.
- **No invented tokens or visual sizes.** Mark missing values `Open` / `UNVERIFIED` and Stop-and-Ask.
- **Semantics ≠ look** is a recurring industry pattern (polymorphic `Component` / `as` / `component`) — recommend only after owner choice.
- **One group at a time in ROADMAP / specs.** `packages/minis/src/components/ui/` grows only from approved specs.
- **Host-aware Mini Apps.** Prefer analyzing system / host fonts over assuming a shipped brand typeface.
- **VKUI navigation excluded.** Epic / View / Panel / Root (and similar iOS-copied web navigation shells) are out of scope for Minis research recommendations; typography-only cites from VKUI are fine.

---

## Research & decision posture

This folder exists so decisions have **arguments and citations**, not vibes.

When a group doc cites other libraries:

1. Prefer primary sources (official docs or repository source) with links.
2. Separate **verified facts about other libraries** from **Minis recommendations**.
3. For each recommendation, write explicitly:
   - **Take because…** (argument for Minis)
   - **Sources** (links)
   - **Reject / defer because…** (what we are _not_ copying from the same research, and why)
4. Never copy external px/pt tables into Minis tokens from the catalog alone.

Primary comparative sources already used for Typography (details in [typography.md](./typography.md)): Telegram UI, Apple HIG, shadcn/ui, Radix Themes, Material 3 / MUI, VKUI (typography only), WeChat Mini Program design guide / WeUI / TDesign, Tailwind Variants + Minis `cn`/`tv`.

---

## How to extend

1. Owner names a new group and its candidates → add `docs/components/<group>.md` and a row in the group index above.
2. For each candidate: role, likely default element, key props under discussion, peculiarities, out of scope, open questions, **Source & why**.
3. Mark unknowns `Open` / `UNVERIFIED` — never invent sizes or tokens.
4. After the owner decides: record the decision in the group file; only then open a component spec.
5. When a component ships: note the PR / export path and update `docs/llms.txt` in the same implementation task.
6. Keep this README as the only cross-group overview; keep deep research inside the group file.

---

## Related docs

- `AGENTS.md` — hard rules and `yarn verify`
- `docs/plans/ROADMAP.md` — goals
- `PROGRESS.md` — in-flight work
- `docs/plans/component-spec-template.md` — mandatory spec before building a UI component (decision → build)
- `docs/llms.txt` — machine-readable export / docs index
