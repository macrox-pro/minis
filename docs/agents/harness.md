# Harness & Verification Loop

## Deterministic Verification Loop

Every implementation task follows this loop:

```text
Plan (Spec) -> Implement -> Format -> Lint -> Build Packages -> Typecheck -> Tests -> Storybook Build -> Playground Build -> Self-Review vs Spec
```

`yarn verify` is the single authoritative done-gate. Run `yarn format` first, then `yarn verify`.

| Gate (in order)        | Command                    | Catches                                                                                                                           |
| ---------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Format                 | `prettier --check .`       | Style drift and Tailwind class order ([ADR 0007](../decisions/0007-prettier-tailwind.md); fix with `yarn format`, never manually) |
| Lint                   | `oxlint --deny-warnings .` | Correctness bugs, `consistent-type-imports`, stray `console` or `any`                                                             |
| Build Packages         | `yarn build:packages`      | Vite 8 Rolldown library bundling, CSS copy, `tsc --emitDeclarationOnly` `.d.ts` output                                            |
| Typecheck              | `yarn typecheck`           | Cross-workspace type errors against built `dist/types`                                                                            |
| Unit & Component Tests | `vitest run`               | Runtime logic, theme/token propagation, portal mounting, navigation & Unibridge integration                                       |
| Storybook Build        | `storybook build`          | Broken stories, invalid docgen metadata, Tailwind v4 CSS integration in Storybook                                                 |
| Playground Build       | `yarn build:apps`          | Real consumer Tailwind v4 `@source` resolution, Vite 8 + PWA + `@unibridge/core/vite` builds                                      |

Add a new gate only when a real defect slips through; document the corresponding rule in `AGENTS.md`.

## Loop Limits & Safety

- **Max 2 fix attempts per distinct failure cause.** Do not blindly rerun the same failing command; read the full error output, inspect installed types or build output, and change approach. On a 3rd failure for the same cause, stop and escalate.
- **Kill-switch:** If `AGENT_STOP` exists at the repository root (gitignored), halt immediately and report current state.
- **Evidence-only completion:** Never claim "should work" or "looks good". Cite the exact `yarn verify` exit status and test names.
- **Supply-chain safety:** Keep Yarn's `npmMinimalAgeGate: 1440` (24h quarantine) enabled in `.yarnrc.yml`. When a brand-new npm version is quarantined, pin the newest version older than 24h (only first-party `@unibridge/*` packages may be preapproved if needed during coordinated releases).
- **No hook skipping or destructive git commands.** Commit and push only when authorized by the task/user.

## Escalation Protocol

Escalate concisely to the human owner (in Russian in chat) when:

1. Retry cap (2 attempts) is reached on a failure cause.
2. A task requires changing a public API, adding a design token category, or adding a runtime dependency.
3. Visual/UX details or host-platform behavior (Telegram, VK, MAX) are missing or can only be confirmed on a real device.

Include: what was tried, exact verified facts, and 2–3 concrete options with a recommendation.
