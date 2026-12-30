# Component Spec Template (Extended Planning)

> Complete applicable sections before coding. Follow the [workflow](../agents/workflow.md) and [UX validation rules](../agents/component-authoring.md). Mark unresolved decisions as `OPEN QUESTION` and confirm them before dependent work.

```markdown
# Component Spec: <ComponentName>

- **Task ID:** <id>
- **State:** proposed | planned | building | evaluating | failed | blocked | done
- **Fix attempts per cause:** 0
- **Owner approval:** <pending or approved scope and decision>
- **Risks and open questions:** ...
- **File Path:** `packages/minis/src/components/ui/<kebab-name>.tsx`
- **Exports:** `<ComponentName>`, `<componentName>Variants`, `type <ComponentName>Props`

## 1. Goal & User References

- **Purpose:** One concise paragraph in the owner's terms.
- **References provided by owner:** <links, screenshots, Figma frames, shadcn/ui references — never invented>
- **UX map for interaction changes:** <visual references, states, action placement and count, keyboard, focus, mobile, approvals>
- **Before platform emulation:** <observed native behavior, approved gap, simpler alternatives and trade-offs>

## 2. Anatomy & Public API Contract

- **DOM parts & `data-slot` map:**
  - Root: `<element>` (`data-slot="<part>"`)
  - Sub-parts (if compound): ...
- **Props signature:**
  - Extends `React.ComponentProps<'<element>'>` (React 19 direct `ref` — no `forwardRef`) + `VariantProps<typeof <componentName>Variants>`
  - Controlled / uncontrolled state props (if interactive): ...

## 3. Styling, Tokens & `tv` Variants Plan

- **Tokens used** (strictly from `src/styles/tokens.css`, no raw hex): ...
- **`tv` recipe (`src/lib/cn.ts`):**
  - `base`: ...
  - `slots` (if multi-part): ...
  - `variants`: ...
  - `defaultVariants`: ...
  - `compoundVariants` / `compoundSlots`: ...
- **Dark mode & accent behavior:** How it responds to `--minis-primary`, `--minis-accent`, host `--ub-theme-*`, and `.dark`.

## 4. Accessibility, Keyboard & Overlays

- **ARIA roles & attributes:** ...
- **Keyboard interactions:** ...
- **Floating UI / Portal usage (if overlay):** `useFloating`, `autoUpdate`, `useDismiss`, `useRole`, `FloatingFocusManager`, `<MinisPortal>` / `<FloatingPortal root={portalContainer}>`.
- **Reduced motion:** Behavior under `prefers-reduced-motion: reduce`.

## 5. Mini App & `@unibridge/react` Integration

- **Safe areas:** Whether any edge pads against `--minis-safe-*` / `useSafeArea()`.
- **Host back button:** Whether an open overlay acquires LIFO `useBackButton(onClose, open)`.
- **Haptics:** Explicit haptic calls (if requested in spec; never added silently).
- **Desktop vs Mobile:** Touch target sizing, hover gating, responsive layout adjustments.

## 6. Stories and evidence

- **Stories:** <affected states and variants to demonstrate, existing or new>
- **Regression checks:** <distinct failure and owning layer, including relevant accessibility checks>
- **Browser evidence:** <interaction or layout checks against the UX map, native baseline where applicable>

## 7. Explicit Out-of-Scope

- List everything intentionally NOT included in this task.

## 8. Implementation Order

1. Implement the approved behavior.
2. Verify each criterion. Reuse existing evidence that still applies. Add a check only for a coverage gap.
3. Update affected stories and documentation, including `docs/llms.txt` for public changes.
4. Run `yarn format` and inspect the diff.
5. Run `yarn verify` and inspect warnings.

## 9. Acceptance Criteria & Evidence Log

1. <Observable criterion> — Evidence: `<test name | command | browser result>`
2. `yarn verify` exits `0` with zero warnings.

Review: independent | self-review. Verdict: FAIL until each criterion has evidence.
Handoff: changed files, checks, warnings, open decisions and next step.
```
