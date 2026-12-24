# Harness & Verification Loop

## Choose checks by scope

- **Research and review** — cite inspected sources, distinguish observations from assumptions and report unverified points. Leave the checkout unchanged.
- **Documentation and agent rules** — verify changed links, paths, examples, task states and rule pointers. Compare API descriptions with declarations, implementation, tests and stories. Check editor globs after moving guidance. Run `yarn prettier --check <changed-files>` for supported files and `git diff --check`. Include new files in the review. Report exactly which checks ran.
- **Implementation** — run the full loop below, including for changes to build or runtime configuration. Run relevant regression tests first. Follow [the workflow](workflow.md) for approval and review.

## Implementation checks

Run `yarn format` first, then `yarn verify` after the final edit. Inspect the diff before and after formatting. Use an isolated copy when formatting would change unrelated files. Disclose differences between the tested copy and the checkout.

| Gate (in order)        | Command                    | Catches                                                                                                                           |
| ---------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Format                 | `prettier --check .`       | Style drift and Tailwind class order ([ADR 0007](../decisions/0007-prettier-tailwind.md); fix with `yarn format`, never manually) |
| Lint                   | `oxlint --deny-warnings .` | Correctness bugs, `consistent-type-imports`, stray `console` or `any`                                                             |
| Build Packages         | `yarn build:packages`      | Vite 8 Rolldown library bundling, CSS copy, `tsc --emitDeclarationOnly` `.d.ts` output                                            |
| Typecheck              | `yarn typecheck`           | Type errors in the library and Storybook sources, and in the playground against built `dist/types`                                |
| Unit & Component Tests | `vitest run`               | Runtime logic, theme/token propagation, portal mounting, navigation & Unibridge integration                                       |
| Storybook Build        | `storybook build`          | Broken stories, invalid docgen metadata, Tailwind v4 CSS integration in Storybook                                                 |
| Playground Build       | `yarn build:apps`          | Real consumer Tailwind v4 `@source` resolution, Vite 8 + PWA + `@unibridge/core/vite` builds                                      |

### Interpret the result

Require exit code 0 **and** zero warnings for implementation. The lint step rejects warnings automatically. Storybook and Vite can print warnings while exiting 0. Review the complete output, including warning symbols such as `▲`. Record the command, exit status, warnings and evidence for each criterion. A green CI status alone is insufficient.

Read the complete failure before editing. If an unrelated baseline issue blocks completion, identify the stage and evidence, report the blocker separately and avoid expanding scope. Never silence a warning to pass the gate.

## Loop Limits & Safety

- **Two fixes per distinct cause.** The initial failure counts as zero fixes. Each subsequent fix and recheck counts once. Do not blindly rerun the same failing command; read the full error output, inspect installed types or build output, and change approach. On a 3rd failure for the same cause, stop and escalate.
- **Kill-switch:** If `AGENT_STOP` exists at the repository root (gitignored), halt immediately and report current state.
- **Evidence-only completion:** Report skipped checks explicitly. Use the scope-specific evidence above.
- **Supply-chain safety:** Keep Yarn's `npmMinimalAgeGate: 1440` (24h quarantine) enabled in `.yarnrc.yml`. When a brand-new npm version is quarantined, pin the newest version older than 24h (only first-party `@unibridge/*` packages may be preapproved if needed during coordinated releases).
- **No hook skipping or destructive git commands.** Commit and push only when authorized by the task/user.

## Escalation Protocol

Escalate concisely to the human owner (in Russian in chat) when:

1. The second fix for the same cause fails verification.
2. A task requires changing a public API, adding a design token category, or adding a runtime dependency.
3. Visual/UX details or host-platform behavior (Telegram, VK, MAX) are missing or can only be confirmed on a real device.

Include: what was tried, exact verified facts, and 2–3 concrete options with a recommendation.
