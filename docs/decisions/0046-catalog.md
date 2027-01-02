# ADR 0046: Approved ten-group component catalog

Status: accepted (2027-01-02)

Owner approval: 2027-01-02, R80C1FB4F revision 2; independent review T3 PASS (#56).

## Context

The previous catalog lock had nine purpose groups. Forms contained 21 rows while Layout had four, and the existing classification mixed value-entry calendars with structural surfaces. The accepted refinement adds an explicit Date and Time group, moves structural display primitives into Layout, places the transient Snackbar family in Overlays and places Toggle controls next to Actions. The catalog must remain searchable by purpose, preserve stable component routes, and give every public component one home.

## Decision

Replace the previous nine-group taxonomy and candidate list with this exact ordered catalog:

| #   | Group         | Rows | Primary purpose                                    |
| --- | ------------- | ---: | -------------------------------------------------- |
| 1   | Typography    |   10 | Text hierarchy and article content.                |
| 2   | Actions       |    5 | Trigger work and choose a pressed action.          |
| 3   | Forms         |   14 | Enter and choose non-temporal values.              |
| 4   | Date and Time |    7 | Enter, browse and choose temporal values.          |
| 5   | Collections   |    6 | Browse ordered or grouped content.                 |
| 6   | Display       |   10 | Show media, metadata and authored content.         |
| 7   | Feedback      |    5 | Show activity, completion and empty/pending state. |
| 8   | Overlays      |    8 | Present temporary surfaces and notifications.      |
| 9   | Navigation    |    7 | Move within the app.                               |
| 10  | Layout        |    8 | Structure space and compose surfaces.              |

The total is 80 rows, including three parts and 77 top-level components. Foundation remains a Storybook section outside this count; Typography/Overview remains the first item inside Typography.

Keep one primary home per public export. Put Toggle and ToggleGroup in Actions, immediately after ButtonGroup. Move CalendarStrip, Calendar, CalendarRange, DatePicker, DateInput, TimeInput and TimePicker from Forms to Date and Time. Keep ColorPicker in Forms. Keep Banner in Display as authored content. Keep Spinner, Progress, CircularProgress, Skeleton and Placeholder in Feedback. Move Snackbar from Feedback to Overlays and add SnackbarProvider as a searchable top-level setup row in Overlays. The useSnackbar hook is documented on SnackbarProvider and linked from Snackbar; it is not an additional catalog row. Move Surface, Card and Divider from Display to Layout with Stack, FixedBar, NavBar and Split. Per the 2027-01-02 amendment below, move Section from Collections to Layout directly after Card. Keep Table, TableHead and TableFooter in Display; preserve BreadcrumbsSeparator as a Navigation part of Breadcrumbs.

Group ids remain the lowercase title except Date and Time, which is date-time. Preserve Docs component paths/routes and names. Storybook group titles and deep links change to match the approved title and order. Parts remain on the parent story and are not duplicate top-level story titles.

### Complete approved row mapping

| ID  | Component            | From        | To            | Story file        | Parent      |
| --- | -------------------- | ----------- | ------------- | ----------------- | ----------- |
| C1  | LargeTitle           | typography  | Typography    | large-title       | —           |
| C2  | Title                | typography  | Typography    | title             | —           |
| C3  | Headline             | typography  | Typography    | headline          | —           |
| C4  | Subheadline          | typography  | Typography    | subheadline       | —           |
| C5  | Text                 | typography  | Typography    | text              | —           |
| C6  | Caption              | typography  | Typography    | caption           | —           |
| C7  | Prose                | typography  | Typography    | prose             | —           |
| C8  | ProseList            | typography  | Typography    | prose-list        | —           |
| C9  | Blockquote           | typography  | Typography    | blockquote        | —           |
| C10 | Code                 | typography  | Typography    | code              | —           |
| C11 | Button               | actions     | Actions       | button            | —           |
| C12 | IconButton           | actions     | Actions       | icon-button       | —           |
| C13 | ButtonGroup          | actions     | Actions       | button-group      | —           |
| C14 | Toggle               | new         | Actions       | toggle            | —           |
| C15 | ToggleGroup          | new         | Actions       | toggle-group      | —           |
| C16 | Form                 | forms       | Forms         | form              | —           |
| C17 | Field                | forms       | Forms         | field             | —           |
| C18 | Label                | forms       | Forms         | label             | —           |
| C19 | Input                | forms       | Forms         | input             | —           |
| C20 | Textarea             | forms       | Forms         | textarea          | —           |
| C21 | PinInput             | forms       | Forms         | pin-input         | —           |
| C22 | Checkbox             | forms       | Forms         | checkbox          | —           |
| C23 | Radio                | forms       | Forms         | radio             | —           |
| C24 | Switch               | forms       | Forms         | switch            | —           |
| C25 | NativeSelect         | forms       | Forms         | native-select     | —           |
| C26 | Select               | forms       | Forms         | select            | —           |
| C27 | MultiSelect          | forms       | Forms         | multi-select      | —           |
| C28 | ColorPicker          | forms       | Forms         | color-picker      | —           |
| C29 | Slider               | forms       | Forms         | slider            | —           |
| C30 | CalendarStrip        | forms       | Date and Time | calendar-strip    | —           |
| C31 | Calendar             | forms       | Date and Time | calendar          | —           |
| C32 | CalendarRange        | forms       | Date and Time | calendar-range    | —           |
| C33 | DatePicker           | forms       | Date and Time | date-picker       | —           |
| C34 | DateInput            | forms       | Date and Time | date-input        | —           |
| C35 | TimeInput            | forms       | Date and Time | time-input        | —           |
| C36 | TimePicker           | forms       | Date and Time | time-picker       | —           |
| C37 | List                 | collections | Collections   | list              | —           |
| C38 | Cell                 | collections | Collections   | cell              | —           |
| C39 | TreeView             | collections | Collections   | tree-view         | —           |
| C40 | Accordion            | collections | Collections   | accordion         | —           |
| C41 | Timeline             | collections | Collections   | timeline          | —           |
| C42 | Steps                | collections | Collections   | steps             | —           |
| C43 | Avatar               | display     | Display       | avatar            | —           |
| C44 | AvatarStack          | display     | Display       | avatar-stack      | —           |
| C45 | Image                | display     | Display       | image             | —           |
| C46 | AspectRatio          | display     | Display       | aspect-ratio      | —           |
| C47 | Badge                | display     | Display       | badge             | —           |
| C48 | Tag                  | display     | Display       | tag               | —           |
| C49 | Banner               | display     | Display       | banner            | —           |
| C50 | Table                | display     | Display       | table             | —           |
| C51 | TableHead            | display     | Display       | table             | Table       |
| C52 | TableFooter          | display     | Display       | table             | Table       |
| C53 | Spinner              | feedback    | Feedback      | spinner           | —           |
| C54 | Progress             | feedback    | Feedback      | progress          | —           |
| C55 | CircularProgress     | feedback    | Feedback      | circular-progress | —           |
| C56 | Skeleton             | feedback    | Feedback      | skeleton          | —           |
| C57 | Placeholder          | feedback    | Feedback      | placeholder       | —           |
| C58 | Modal                | overlays    | Overlays      | modal             | —           |
| C59 | Sheet                | overlays    | Overlays      | sheet             | —           |
| C60 | ActionSheet          | overlays    | Overlays      | action-sheet      | —           |
| C61 | Popover              | overlays    | Overlays      | popover           | —           |
| C62 | Tooltip              | overlays    | Overlays      | tooltip           | —           |
| C63 | Dropdown             | overlays    | Overlays      | dropdown          | —           |
| C64 | Snackbar             | feedback    | Overlays      | snackbar          | —           |
| C65 | SnackbarProvider     | new         | Overlays      | snackbar-provider | —           |
| C66 | Tabs                 | navigation  | Navigation    | tabs              | —           |
| C67 | Tabbar               | navigation  | Navigation    | tabbar            | —           |
| C68 | SegmentedControl     | navigation  | Navigation    | segmented-control | —           |
| C69 | Breadcrumbs          | navigation  | Navigation    | breadcrumbs       | —           |
| C70 | BreadcrumbsSeparator | navigation  | Navigation    | breadcrumbs       | Breadcrumbs |
| C71 | Pagination           | navigation  | Navigation    | pagination        | —           |
| C72 | Link                 | navigation  | Navigation    | link              | —           |
| C73 | Stack                | layout      | Layout        | stack             | —           |
| C74 | Surface              | display     | Layout        | surface           | —           |
| C75 | Card                 | display     | Layout        | card              | —           |
| C76 | Section              | collections | Layout        | section           | —           |
| C77 | Divider              | display     | Layout        | divider           | —           |
| C78 | FixedBar             | layout      | Layout        | fixed-bar         | —           |
| C79 | NavBar               | layout      | Layout        | nav-bar           | —           |
| C80 | Split                | layout      | Layout        | split             | —           |

## Amendment — 2027-01-02: Section moves to Layout

Owner review found an internal inconsistency: `Section` is a structural, card-like `Surface` container with optional header/footer slots and arbitrary caller content, not a collection of rows. Keeping it in Collections while `Surface`, `Card` and `Divider` belong to Layout split the structural surface family across two groups.

This amendment supersedes the Section placement above while preserving the rest of the approved taxonomy:

- Move `Section` from Collections to Layout directly after `Card`: Layout becomes `Stack`, `Surface`, `Card`, `Section`, `Divider`, `FixedBar`, `NavBar`, `Split` (8 rows).
- Collections becomes `List`, `Cell`, `TreeView`, `Accordion`, `Timeline`, `Steps` (6 rows); its relative order is unchanged.
- Total rows remain 80, including three parts and 77 top-level components. Section keeps its public API, `section` slug, route, story module and docs `Layout/Section` title; only its catalog group, order and Storybook group change. Row IDs C1–C80 are renumbered in the new approved order.
- Alternatives rejected: keeping `Section` in Collections preserves an inconsistent split between card-like surfaces; creating a separate Surfaces group fragments the catalog further and is outside this approved taxonomy scope; moving `Section` before `Card` separates it from the `Surface`/`Card` family it composes.

Update artifacts mirroring this amendment: `docs/components/README.md`, `docs/llms.txt`, `docs/component-review.md`, `apps/docs` catalog and generated docs content, Storybook `section.stories.tsx` title and `main.ts` `storySorts`, and their count assertions (Collections 6, Layout 8).

## Alternatives rejected

- Retain nine groups and move only the explicitly changed items: least migration work, but leaves Forms at 21 rows and Layout at four despite the temporal family and structural surfaces having distinct purposes.
- Alphabetical catalog with search: helps known-name lookup but buries related controls and weakens the purpose-first grouping used by the site and Storybook.
- Add several small groups for surfaces and value types: further fragments already-short sections and makes more navigation headings without reducing the largest group enough to justify the cost.
- Put SnackbarProvider only in prose beneath Snackbar: hides setup and the hook surface from the catalog. It is a provider with its own props and independently testable story, so it gets one searchable top-level row; useSnackbar is documented there.
- Treat parts as separate top-level rows: would duplicate parent story titles and routes; the approved three parts stay with their parent story.

The criteria are findability by task, one home per export, reduce the longest expanded list, preserve stable component routes and keep related APIs together.

## Migration and breaking changes

The owner-approved taxonomy replaces the prior nine-group lock. Update docs/components/README.md, Docs group definitions, navigation, generated JSON, Storybook story titles/order, component review and docs/llms.txt from the mapping above. Preserve component slugs and story module basenames; record that Storybook deep links change with group titles. Keep the existing Navigation display-title exception and its navigation id. Update the group title/type for Date and Time to use id date-time.

The parser in apps/docs/scripts/content-lib.ts reads numeric rows only from the section headed exactly ## Locked groups. Keep that heading and a numbered group table within that section; put the 80-row component table after the next H2 so it cannot be parsed as additional groups.

## Consequences and verification

The longest group falls from 21 to 14 rows at the cost of one additional collapsed heading. The accepted order is Foundation outside count, then Typography, Actions, Forms, Date and Time, Collections, Display, Feedback, Overlays, Navigation and Layout. Before release, T10 must assert all ten exact titles and ids, all 80 unique rows, all three partOf mappings, their story files, route/slug stability, group counts, Storybook prefixes and generated-content parity. Browser checks cover active-group expansion, disclosure keyboard, counts, routes and mobile close behavior at 320px and 1024px+.

## References

- [shadcn Base component navigation](https://ui.shadcn.com/docs/components/base/toggle) and [Mantine category navigation](https://mantine.dev/core/menu/), accessed 2027-01-02.
- [ADR 0037](0037-toggle-controls.md), [ADR 0039](0039-icon-button.md), [ADR 0040](0040-spinner-states.md), [ADR 0042](0042-stack-justification.md), [ADR 0043](0043-snackbar-provider.md) and [ADR 0044](0044-dropdown-submenus.md) define the changed component surfaces.
- This decision supersedes the nine-group lock formerly recorded in docs/components/README.md. The README keeps the exact parser heading and mirrors this mapping.
