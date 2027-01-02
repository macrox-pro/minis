# ADR 0039: IconButton shape, fill and safe link example

Status: accepted (2027-01-02)

Owner approval: 2027-01-02, R80C1FB4F revision 2; independent review T3 PASS (#56).

## Context

IconButton currently has only size and a filled secondary surface. It needs a circular control and a transparent alternative while retaining its existing polymorphic button, anchor and custom-root contract. Its Link story currently includes two live external destinations, so opening the documented example can leave Storybook or Docs.

## Decision

Keep IconButton and its existing polymorphic overloads and direct ref. Add shape with square as the default and circle as the alternative, and variant with secondary as the default and ghost as the transparent, borderless alternative. Keep the sm/md/lg control dimensions and matching icon tokens. Circle uses rounded-full; square keeps the existing rounded-control shape. Secondary retains the current fill and hover treatment. Ghost has transparent background and foreground text, with a secondary hover fill. Both preserve focus-visible rings, pressed brightness and the existing disabled/aria-disabled visual and activation gates.

Keep the existing tv recipe. Do not compose the full Button recipe into IconButton: Button adds padding, minimum width, loading and gradient/effect behavior that would leak unrelated compound styles. Snackbar close may render IconButton with ghost and inverse foreground.

The Link story uses two native anchors with named decorative icons and local, unique fragment hrefs generated per instance. Each ordinary click, including pointer, tap-generated click and Enter activation, is prevented so the preview does not navigate or change the URL. Prevent middle-button auxiliary activation too. Keep one pre-mounted, nonfocusable role=status region below the link row. It reports the destination and activation count, remains visible without a timer, and does not steal focus. Explain that the anchors are previews in the story description. A local fragment remains the browser-owned fallback for context-menu open-link behavior.

## Alternatives rejected

- A round boolean hides the actual geometry and does not compose clearly if another shape is added.
- A radius token prop leaks an implementation detail instead of describing control shape.
- An outline variant still frames the control and does not provide a borderless action.
- Silent preventDefault keeps the current context but gives no visible response and makes the links appear broken.
- A modal takes focus for an example with no decision, a Snackbar disappears on a timer and a new tab interrupts the preview.
- Live external anchors can navigate away from the preview. MUI’s documentation examples cancel ordinary link navigation, but their source routes activation feedback only to the console; this decision adds visible persistent status feedback for Docs and Storybook.

The criteria are coherent names beside Button, reuse of the existing recipe, native link semantics, preview feedback, focus stability and no navigation from ordinary activation.

## Migration and breaking changes

No old props are removed. Callers may opt into shape=circle or variant=ghost; default square/secondary styling is retained. Existing Button, href and custom Component polymorphism, including Component precedence over href, remains as documented by ADR 0036.

## Consequences and verification

The two options produce a four-cell shape/variant matrix at each size. Verify computed dimensions and radius, focus, pressed state, disabled buttons and anchors, custom roots and refs. For the Link story, verify click, tap, Enter, disabled state, repeat counts, unchanged location including hash, blocked middle click and stable focus; check that the status is visible and named in both Docs and Storybook.

The approved source benchmark uses Material UI v9.6.0 Links and BasicBreadcrumbs demos. At 320px and 1024px+, the native anchor markup and handler are the same; the local baseline measured a 40px target and a 24px status below it with no overflow. That benchmark is design evidence, not final implementation verification.

## References

- [Material UI Link demo](https://mui.com/material-ui/react-link/) and pinned [Links example source](https://github.com/mui/material-ui/blob/v9.6.0/docs/data/material/components/links/Links.tsx#L5-L24), accessed 2027-01-02.
- [Material UI BasicBreadcrumbs source](https://github.com/mui/material-ui/blob/v9.6.0/docs/data/material/components/breadcrumbs/BasicBreadcrumbs.tsx#L6-L27), accessed 2027-01-02.
- [ADR 0036](0036-ui-api-audit-additions.md) for polymorphic roots and [ADR 0022](0022-no-icons-in-ui-package.md) for caller-supplied icons.
