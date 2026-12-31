# ADR 0025: Placeholder as the single empty-state component

Status: accepted (2026-12-31)

Owner approval: 2026-12-31 (RC8345B63, T10 v2.2; Empty removal approved).

Context: `Empty` and `Placeholder` both express an empty state but place their
leading content and copy differently. Keeping two public components preserves
duplicate APIs; changing Placeholder to Empty's contract breaks existing
Placeholder consumers and adds another migration.

Decision: Remove the `Empty` component, `EmptyProps`, `emptyVariants`, its
exports, tests and Storybook story. `Placeholder` remains the sole public
empty-state component with its existing `header`, `description`, `action` and
`children` API. Migrate `Empty.before` to `Placeholder.children` and
`Empty.title` to `Placeholder.header`; place any trailing explanatory copy in
the existing description composition. Preserve the established Placeholder
visual order: leading children, header, description, then optional action.

Alternatives rejected: leaving both components fails the approved
consolidation; renaming Empty's slots into Placeholder discards Placeholder's
existing contract; a deprecated Empty alias contradicts the approved public
removal and prolongs the duplicate. Preserving Placeholder minimizes new API
surface while honoring the requested breaking change.

Evidence: Ant Design Empty, shadcn Empty and Chakra Empty State represent a
visual, copy and optional-action composition, while their slot/API shapes vary:
[Ant Design](https://ant.design/components/empty/),
[shadcn/ui](https://ui.shadcn.com/docs/components/base/empty),
[Chakra UI](https://chakra-ui.com/docs/components/empty-state), and
[Gravity UI PlaceholderContainer](https://gravity-ui.com/components/uikit/placeholder-container).
Repository inventory found Empty use in Playground and the Empty story; the
other `Empty` string in a test is an unrelated value.

Consequences: this is a breaking public export removal. Migrate every import,
story, test, catalog entry, documentation page and generated artifact; explain
the mapping in the migration notes. Review the story's copy spacing because
Empty's former trailing Caption styling is not part of Placeholder's API.
