# Component Spec Template (Extended Planning)

> Fill every section before writing component code. Leave no section guessed — mark missing details as `OPEN QUESTION` and confirm with the human owner at the Approval Gate.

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

## 6. Stories & Test Matrix

- **Storybook (`<kebab-name>.stories.tsx`):** Default, all variant axes, dark/light + accent override, disabled/loading/error states.
- **Unit & a11y tests (`<kebab-name>.test.tsx`):**
  - Renders `data-slot` attributes and forwards `ref` + `className` override via `cn`/`tv`.
  - Covers every variant, keyboard/click interaction, controlled/uncontrolled behavior, and overlay dismiss/portal mounting.

## 7. Explicit Out-of-Scope

- List everything intentionally NOT included in this task.

## 8. Implementation Order

In the local plan, repeat each behavior and test pair as needed. Name evidence for each todo.

1. Implement one approved behavior.
2. Test that behavior.
3. Add one story in `packages/storybook/.storybook/`.
4. Update `docs/llms.txt`.
5. Run `yarn format` and inspect the diff.
6. Run `yarn verify` and inspect warnings.

## 9. Acceptance Criteria & Evidence Log

1. <Observable criterion> — Evidence: `<test name | command>`
2. `yarn verify` exits `0` with zero warnings.

Review: independent | self-review. Verdict: FAIL until each criterion has evidence.
Handoff: changed files, checks, warnings, open decisions and next step.
```
