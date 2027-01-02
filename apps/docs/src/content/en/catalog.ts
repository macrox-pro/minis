import type { CatalogGroup, ComponentContent } from '../types'

export const groups: CatalogGroup[] = [
  { id: 'typography', title: 'Typography', purpose: 'Text hierarchy and article rhythm' },
  { id: 'actions', title: 'Actions', purpose: 'Trigger actions' },
  { id: 'forms', title: 'Forms', purpose: 'Enter and choose values' },
  { id: 'date-time', title: 'Date and Time', purpose: 'Choose or enter dates and times' },
  { id: 'collections', title: 'Collections', purpose: 'Browse and pick rows' },
  { id: 'display', title: 'Display', purpose: 'Media, metadata and authored content' },
  { id: 'feedback', title: 'Feedback', purpose: 'Show activity, completion and empty states' },
  { id: 'overlays', title: 'Overlays', purpose: 'Present temporary surfaces and notifications' },
  { id: 'navigation', title: 'Navigation', purpose: 'Move within the app' },
  { id: 'layout', title: 'Layout', purpose: 'Structure space' },
]

export const components: ComponentContent[] = [
  // Typography
  {
    name: 'LargeTitle',
    group: 'typography',
    storyFile: 'large-title',
    summary: 'Largest heading role for page-level titles.',
    accessibility: 'Renders a native h1 by default; change the element with Component when needed.',
  },
  {
    name: 'Title',
    group: 'typography',
    storyFile: 'title',
    summary: 'Section title role with three heading levels.',
    accessibility: 'Renders h2 by default; level selects h2, h3 or h4.',
  },
  {
    name: 'Headline',
    group: 'typography',
    storyFile: 'headline',
    summary: 'Compact section heading for dense content blocks.',
    accessibility: 'Renders a native h5 by default; keep the document heading order meaningful.',
  },
  {
    name: 'Subheadline',
    group: 'typography',
    storyFile: 'subheadline',
    summary: 'Supporting heading role with two sizes.',
    accessibility: 'Renders h6 by default; pass Component to render another element.',
  },
  {
    name: 'Text',
    group: 'typography',
    storyFile: 'text',
    summary: 'Body text role with weight and capitalization options.',
    accessibility: 'Renders a span by default; pass Component="p" for paragraphs.',
  },
  {
    name: 'Caption',
    group: 'typography',
    storyFile: 'caption',
    summary: 'Small supporting text role at two levels.',
    accessibility: 'Renders a span by default; keep muted text contrast readable on every surface.',
  },
  {
    name: 'Prose',
    group: 'typography',
    storyFile: 'prose',
    summary: 'Article container applying rhythm to headings, paragraphs and lists.',
    accessibility: 'Use for long-form content; child headings keep their own semantic levels.',
  },
  {
    name: 'ProseList',
    group: 'typography',
    storyFile: 'prose-list',
    summary: 'Ordered or unordered list styled for article Prose.',
    accessibility: 'Renders ul or ol when ordered; keep list items as direct children.',
  },
  {
    name: 'Blockquote',
    group: 'typography',
    storyFile: 'blockquote',
    summary: 'Quotation block with accent rail, citation and optional icon.',
    accessibility: 'Renders a native blockquote; cite is exposed as the citation.',
  },
  {
    name: 'Code',
    group: 'typography',
    storyFile: 'code',
    summary: 'Inline code snippet styled on the code element.',
    accessibility: 'Renders a native code element so assistive technology reads it verbatim.',
  },
  // Actions
  {
    name: 'Button',
    group: 'actions',
    storyFile: 'button',
    summary: 'Primary action trigger with six variants, three sizes and loading state.',
    accessibility:
      'Native button by default; disabled and aria-disabled controls block activation. Loading keeps the accessible name and width.',
  },
  {
    name: 'IconButton',
    group: 'actions',
    storyFile: 'icon-button',
    summary: 'Square or circular icon-only button or link with filled or no-fill variants in three sizes.',
    accessibility: 'Always provide aria-label because the control has no visible text; href renders an anchor root.',
  },
  {
    name: 'ButtonGroup',
    group: 'actions',
    storyFile: 'button-group',
    summary:
      'Groups related buttons with shared corners; supports horizontal or vertical orientation and nested groups.',
    accessibility: 'Renders a group role without owning selection; give each meaningful group an accessible name.',
  },
  {
    name: 'Toggle',
    group: 'actions',
    storyFile: 'toggle',
    summary: 'Controlled or uncontrolled pressed action button with ghost or outline variants.',
    accessibility:
      'Native button with aria-pressed. Press toggles only when enabled; provide an accessible label for icon-only content.',
  },
  {
    name: 'ToggleGroup',
    group: 'actions',
    storyFile: 'toggle-group',
    summary: 'Single or multiple pressed selection with roving keyboard focus.',
    accessibility:
      'Name the group. Arrow keys move focus, Home and End reach the first and last enabled item, and Enter or Space activates the focused item.',
  },
  // Forms
  {
    name: 'Form',
    group: 'forms',
    storyFile: 'form',
    summary: 'Native form wrapping children in a vertical Stack.',
    accessibility: 'Native form semantics; submit and validation behavior follow native forms.',
  },
  {
    name: 'Field',
    group: 'forms',
    storyFile: 'field',
    summary: 'Groups a label, control, description and error state.',
    accessibility:
      'Merges aria-describedby and aria-invalid onto the control; use explicit htmlFor for custom controls.',
  },
  {
    name: 'Label',
    group: 'forms',
    storyFile: 'label',
    summary: 'Native label with three typography weights.',
    accessibility: 'Connect with htmlFor or place beside one control inside Field.',
  },
  {
    name: 'Input',
    group: 'forms',
    storyFile: 'input',
    summary: 'Native text input with optional leading and trailing adornments.',
    accessibility: 'Native input owns id, ref, name, disabled and aria attributes; pair it with Label or Field.',
  },
  {
    name: 'Textarea',
    group: 'forms',
    storyFile: 'textarea',
    summary: 'Native multi-line text field sharing the kit field styling.',
    accessibility: 'Native textarea owns id, ref, name and aria attributes; pair it with Label or Field.',
  },
  {
    name: 'PinInput',
    group: 'forms',
    storyFile: 'pin-input',
    summary: 'Segmented one-time-code input with paste and masking support.',
    accessibility:
      'One group with cell inputs; the hidden value input submits under name. Label the group with Field or override each accessible digit name with getDigitLabel(index, count); indices start at zero.',
  },
  {
    name: 'Checkbox',
    group: 'forms',
    storyFile: 'checkbox',
    summary: 'Native checkbox with the kit state styling and three sizes.',
    accessibility: 'Native checkbox; provide its label through Field or an associated Label.',
  },
  {
    name: 'Radio',
    group: 'forms',
    storyFile: 'radio',
    summary: 'Native radio input for one choice in a group.',
    accessibility: 'Native radio; share a name within a group and label every option.',
  },
  {
    name: 'Switch',
    group: 'forms',
    storyFile: 'switch',
    summary: 'Binary toggle with an animated track over a native checkbox.',
    accessibility: 'Renders role=switch over a hidden native input; children provide the accessible name.',
  },
  {
    name: 'NativeSelect',
    group: 'forms',
    storyFile: 'native-select',
    summary: 'Native select styled like the kit text fields with an internal chevron.',
    accessibility:
      'Native select; label it with Field or Label, keep option children native, and use register() for forms.',
  },
  {
    name: 'Select',
    group: 'forms',
    storyFile: 'select',
    summary:
      'Custom single select with a field button or inline editable combobox, listbox search, explicit creation and custom-option management.',
    accessibility:
      'Button mode uses an HTMLButtonElement ref; editable mode uses an inline HTMLInputElement combobox that owns the Field label and ARIA. Its anchored popup is non-modal at every width. Edit options opens a custom-only manager with a named Delete button per row; predefined options are not deletable. Popup, search, management, create and delete strings can be overridden independently through labels. Wire forms through Controller.',
  },
  {
    name: 'MultiSelect',
    group: 'forms',
    storyFile: 'multi-select',
    summary:
      'Custom multiple select with chips, field button or inline editable combobox, search, explicit creation, custom-option management and inline or below-field chips.',
    accessibility:
      'Editable mode uses an HTMLInputElement combobox and non-modal anchored popup at every width; Edit options opens a custom-only manager with a named Delete button per row, chips retain their own remove buttons, and the listbox is aria-multiselectable. chipsPlacement can keep chips inside the field or move them to a wrapping row below with an overridable summary in non-editable mode. Popup, search, management, create/delete, clear-selection and chip-removal strings can be overridden independently. Wire forms through Controller.',
  },
  {
    name: 'ColorPicker',
    group: 'forms',
    storyFile: 'color-picker',
    summary: 'Responsive opaque hex color field with native color shortcut, RGB sliders and a hex editor.',
    accessibility:
      'A named button opens a responsive dialog with labeled Red, Green and Blue sliders and a hex input; dialogTitle sets the accessible dialog name and visible narrow Sheet title, labels can override the native color, RGB, hex, validation and Done strings, and the hidden input submits the canonical value.',
  },
  {
    name: 'Slider',
    group: 'forms',
    storyFile: 'slider',
    summary: 'Single-value or [start, end] range slider built on native range inputs.',
    accessibility:
      'Native range inputs provide keyboard and screen reader support; range getAriaLabel names thumb 0 as the lower thumb and thumb 1 as the upper thumb, taking precedence over aria-labelledby. Otherwise explicit or Field labelling reaches both thumbs with unique Minimum/Maximum suffixes.',
  },
  // Date and Time
  {
    name: 'CalendarStrip',
    group: 'date-time',
    storyFile: 'calendar-strip',
    summary: 'Controlled horizontal date strip with pins and smooth centering.',
    accessibility: 'Single Tab stop with arrow-key date movement; pin dots are decorative.',
  },
  {
    name: 'Calendar',
    group: 'date-time',
    storyFile: 'calendar',
    summary: 'Month-grid single-date selector with bounded days and typed day styling.',
    accessibility:
      'APG date grid: arrows move focus, Home/End and PageUp/PageDown jump, Enter/Space selects. Disabled days stay focusable. previousMonthLabel and nextMonthLabel override the month navigation names.',
  },
  {
    name: 'CalendarRange',
    group: 'date-time',
    storyFile: 'calendar-range',
    summary: 'Month-grid range selector with a continuous band and endpoint highlights.',
    accessibility:
      'APG date grid; aria-selected covers the inclusive range and disabled days cannot be endpoints. previousMonthLabel and nextMonthLabel override the month navigation names.',
  },
  {
    name: 'DatePicker',
    group: 'date-time',
    storyFile: 'date-picker',
    summary: 'Field trigger presenting a Calendar in a Popover or bottom Sheet.',
    accessibility:
      'Trigger exposes aria-haspopup, aria-expanded and aria-controls; dialogTitle sets the accessible dialog name and visible narrow Sheet title, month controls have per-instance names, and Escape/outside press close without committing and return focus to the trigger.',
  },
  {
    name: 'DateInput',
    group: 'date-time',
    storyFile: 'date-input',
    summary: 'Masked date field following the locale format with an optional calendar picker.',
    accessibility:
      'Native input keeps id, ref, name and aria attributes; invalid entries set aria-invalid without committing. openLabel names the picker button; dialogTitle and previousMonthLabel/nextMonthLabel override the overlay title and month controls.',
  },
  {
    name: 'TimeInput',
    group: 'date-time',
    storyFile: 'time-input',
    summary: 'Masked 24-hour time field with an optional wheel picker.',
    accessibility:
      'Native input keeps id, ref, name and aria attributes; invalid entries set aria-invalid. openLabel, dialogTitle, hoursLabel and minutesLabel override the trigger, overlay title and wheel listbox names. Wheel changes commit immediately and stay open; doneLabel closes without another commit.',
  },
  {
    name: 'TimePicker',
    group: 'date-time',
    storyFile: 'time-picker',
    summary: 'Two-column 24-hour time wheel with keyboard and scroll selection.',
    accessibility:
      'Each column is a listbox with one roving tab stop; hoursLabel and minutesLabel override its names; arrows, Home/End and PageUp/PageDown move the centered value and Enter/Space commits.',
  },
  // Collections
  {
    name: 'List',
    group: 'collections',
    storyFile: 'list',
    summary: 'Vertical list container for composed Cell rows.',
    accessibility: 'Renders a native ul; wrap each row in li.',
  },
  {
    name: 'Cell',
    group: 'collections',
    storyFile: 'cell',
    summary: 'Rounded row with leading, subtitle and trailing slots.',
    accessibility:
      'Pressable rows use Enter and Space; disabled rows expose aria-disabled, skip hover and activation, and leave nested control disabling to the caller.',
  },
  {
    name: 'TreeView',
    group: 'collections',
    storyFile: 'tree-view',
    summary: 'Nested tree with controlled or uncontrolled expansion and single selection.',
    accessibility:
      'Uses tree, treeitem and group semantics with roving focus, Arrow keys, Home/End and typeahead; disabled branches stay collapsed and out of keyboard navigation.',
  },
  {
    name: 'Accordion',
    group: 'collections',
    storyFile: 'accordion',
    summary: 'Expandable item list with single or multiple expansion.',
    accessibility:
      'Single mode (omitted or type="single") takes a string value and callback; type="multiple" takes string arrays. Panels use region semantics and become inert when closed; item headers are keyboard controls.',
  },
  {
    name: 'Timeline',
    group: 'collections',
    storyFile: 'timeline',
    summary: 'Vertical ordered event rail with markers, times and descriptions.',
    accessibility: 'Renders an ordered list; markers are decorative next to time and title.',
  },
  {
    name: 'Steps',
    group: 'collections',
    storyFile: 'steps',
    summary: 'Vertical stage list with all, one and progress display modes.',
    accessibility: 'Renders an ordered list; marker state is visual and stage titles carry the meaning.',
  },
  // Display
  {
    name: 'Avatar',
    group: 'display',
    storyFile: 'avatar',
    summary: 'Circular or square identity image with fallback content.',
    accessibility: 'Provide alt with src or text fallback; hide decorative avatars from assistive technology.',
  },
  {
    name: 'AvatarStack',
    group: 'display',
    storyFile: 'avatar-stack',
    summary: 'Overlapping avatar row with a clamped count and overflow label.',
    accessibility: 'The overflow label names hidden avatars; visible images keep their alt text.',
  },
  {
    name: 'Image',
    group: 'display',
    storyFile: 'image',
    summary: 'Image element with aspect ratio and cover or contain fit.',
    accessibility: 'Always provide alt; use an empty alt for decorative images.',
  },
  {
    name: 'AspectRatio',
    group: 'display',
    storyFile: 'aspect-ratio',
    summary: 'Container preserving a width-to-height ratio around content.',
    accessibility: 'Layout-only wrapper; content keeps its own semantics.',
  },
  {
    name: 'Badge',
    group: 'display',
    storyFile: 'badge',
    summary: 'Compact count, label or status dot with semantic modes.',
    accessibility: 'Decorative dots can be aria-hidden; provide text when the badge conveys state.',
  },
  {
    name: 'Tag',
    group: 'display',
    storyFile: 'tag',
    summary: 'Compact filter or metadata label with optional adornments.',
    accessibility: 'Use button semantics only when interactive; remove controls need an accessible name.',
  },
  {
    name: 'Banner',
    group: 'display',
    storyFile: 'banner',
    summary: 'Promotional or informational strip with slots and an optional close control.',
    accessibility:
      'The optional close icon button is named Close by default and can be localized with closeLabel; heading level is owned by the caller.',
  },
  {
    name: 'Table',
    group: 'display',
    storyFile: 'table',
    summary: 'Styled native table for header and row composition.',
    accessibility: 'Renders a native table; include a caption and scope attributes in composed markup.',
  },
  {
    name: 'TableHead',
    group: 'display',
    storyFile: 'table',
    partOf: 'Table',
    summary: 'Native table header cell with controlled sort and filter controls.',
    accessibility:
      'Sort direction is exposed with aria-sort; the filter button names its dialog, reports active state and keeps focus in a responsive Popover or Sheet. labels.getFilterLabel formats the shared filter name; clear, done and filterActive can be overridden.',
  },
  {
    name: 'TableFooter',
    group: 'display',
    storyFile: 'table',
    partOf: 'Table',
    summary: 'Styled native table footer for totals and summary rows.',
    accessibility: 'Compose native th scope="row" and td cells inside the tfoot.',
  },
  // Feedback
  {
    name: 'Spinner',
    group: 'feedback',
    storyFile: 'spinner',
    summary: 'Caller-controlled loading, success and error states with a persistent decorative children slot.',
    accessibility:
      'Announces Loading, Success or Error through a polite status region. Children are decorative and hidden from assistive technology; use aria-label or aria-labelledby to provide a task-specific name.',
  },
  {
    name: 'Progress',
    group: 'feedback',
    storyFile: 'progress',
    summary: 'Determinate bar or segmented steps indicator with a complete state.',
    accessibility:
      'Exposes progressbar semantics with aria-valuemin, aria-valuemax and aria-valuenow; pass aria-label to describe the task.',
  },
  {
    name: 'CircularProgress',
    group: 'feedback',
    storyFile: 'circular-progress',
    summary: 'Determinate circular progress ring with optional centered content.',
    accessibility:
      'Exposes progressbar semantics and current value; centered decorative content is hidden from assistive technology.',
  },
  {
    name: 'Skeleton',
    group: 'feedback',
    storyFile: 'skeleton',
    summary: 'Pulsing placeholder block for loading content.',
    accessibility: 'Hidden from assistive technology with aria-hidden.',
  },
  {
    name: 'Placeholder',
    group: 'feedback',
    storyFile: 'placeholder',
    summary: 'Generic placeholder block with visual, header, description and action slots.',
    accessibility: 'Provide header text that names the missing content state.',
  },
  // Overlays
  {
    name: 'Modal',
    group: 'overlays',
    storyFile: 'modal',
    summary: 'Centered modal dialog with focus trap, scroll lock and overlay elevation.',
    accessibility:
      'Dialog semantics with optional title heading; Escape and backdrop close once; focus is trapped and returned.',
  },
  {
    name: 'Sheet',
    group: 'overlays',
    storyFile: 'sheet',
    summary: 'Bottom sheet dialog sliding from the viewport bottom.',
    accessibility: 'Dialog semantics; Escape and backdrop dismiss; focus is trapped and returned.',
  },
  {
    name: 'ActionSheet',
    group: 'overlays',
    storyFile: 'action-sheet',
    summary: 'List of actions presented in a bottom sheet.',
    accessibility:
      'Dialog semantics with button rows; Escape and backdrop dismiss; label the sheet when it has no title.',
  },
  {
    name: 'Popover',
    group: 'overlays',
    storyFile: 'popover',
    summary: 'Click-triggered floating panel with non-modal focus management.',
    accessibility:
      'Trigger connects with aria-expanded and aria-controls; Escape and outside press close; placement defaults to bottom-start.',
  },
  {
    name: 'Tooltip',
    group: 'overlays',
    storyFile: 'tooltip',
    summary: 'Hover and focus tooltip with a positioned arrow, connected through aria-describedby.',
    accessibility:
      'Opens on mouse hover and keyboard focus, ignores touch; the arrow is aria-hidden and bubble text is linked through aria-describedby.',
  },
  {
    name: 'Dropdown',
    group: 'overlays',
    storyFile: 'dropdown',
    summary: 'Anchored action menu with nested desktop cascades and touch drill-down, separate from value selection.',
    accessibility:
      'Menu and submenu semantics support arrows, Home/End, typeahead, Escape and normal Tab exit; touch users can drill in and return to the parent. Disabled commands remain focusable and inert.',
  },
  {
    name: 'Snackbar',
    group: 'overlays',
    storyFile: 'snackbar',
    summary: 'Transient status toast rendered through the portal with a peek stack.',
    accessibility:
      'Status region with a Close icon button named by closeLabel; duration={0} keeps it open until dismissed. Use SnackbarProvider and useSnackbar for coordinated instances.',
  },
  {
    name: 'SnackbarProvider',
    group: 'overlays',
    storyFile: 'snackbar-provider',
    summary: 'Provider-owned portal and queue for animated Snackbar notifications.',
    accessibility:
      'Call useSnackbar inside the provider. Notifications use status semantics and expose a named close button.',
  },
  // Navigation
  {
    name: 'Tabs',
    group: 'navigation',
    storyFile: 'tabs',
    summary: 'Tabbed panel switcher with roving arrow-key selection.',
    accessibility: 'tablist, tab and tabpanel semantics; arrows move with wrap, Home and End jump to enabled ends.',
  },
  {
    name: 'Tabbar',
    group: 'navigation',
    storyFile: 'tabbar',
    summary: 'Bottom navigation bar with items, icons, labels and badges.',
    accessibility:
      'Navigation landmark labelled Tabs by default; badges render with or without icons, the selected item uses aria-current=page and arrows move between items.',
  },
  {
    name: 'SegmentedControl',
    group: 'navigation',
    storyFile: 'segmented-control',
    summary: 'Single-choice segmented control with keyboard roving selection.',
    accessibility: 'Radio group semantics; arrows move the selection and Field or aria-label names the group.',
  },
  {
    name: 'Breadcrumbs',
    group: 'navigation',
    storyFile: 'breadcrumbs',
    summary: 'Breadcrumb trail with maxItems collapse and a configurable separator.',
    accessibility:
      'Navigation landmark labelled Breadcrumb; the current page uses aria-current=page and separator glyphs are aria-hidden.',
  },
  {
    name: 'BreadcrumbsSeparator',
    group: 'navigation',
    storyFile: 'breadcrumbs',
    partOf: 'Breadcrumbs',
    summary: 'Default breadcrumb divider with slash, chevron and dot glyphs.',
    accessibility: 'Hidden from assistive technology; custom children replace the glyph.',
  },
  {
    name: 'Pagination',
    group: 'navigation',
    storyFile: 'pagination',
    summary:
      'Page navigation with a required pageCount, optional previous/next icons and a responsive one-line control when space permits.',
    accessibility:
      'Navigation landmark named Pagination by default; previousLabel and nextLabel name the controls, and before/after icon slots decorate previous and next actions.',
  },
  {
    name: 'Link',
    group: 'navigation',
    storyFile: 'link',
    summary: 'Text anchor with optional leading and trailing adornments.',
    accessibility: 'Renders a native anchor; provide discernible link text.',
  },
  // Layout
  {
    name: 'Stack',
    group: 'layout',
    storyFile: 'stack',
    summary: 'Vertical or horizontal layout applying the kit spacing scale with optional between justification.',
    accessibility: 'Layout-only wrapper; no extra semantics.',
  },
  {
    name: 'Surface',
    group: 'layout',
    storyFile: 'surface',
    summary: 'Themed surface panel supporting a typed native element.',
    accessibility: 'Layout-only container; choose a semantic element with Component for articles or regions.',
  },
  {
    name: 'Card',
    group: 'layout',
    storyFile: 'card',
    summary: 'Surface card with four padding steps and media, header, body and footer slots.',
    accessibility:
      'Renders a non-interactive surface; choose its Surface variant for decoration and compose interactive controls in the slots.',
  },
  {
    name: 'Section',
    group: 'layout',
    storyFile: 'section',
    summary: 'Surface-based titled container for related content.',
    accessibility: 'Renders a native section and names it from a text header via aria-labelledby.',
  },
  {
    name: 'Divider',
    group: 'layout',
    storyFile: 'divider',
    summary: 'Horizontal or vertical rule separating content groups.',
    accessibility: 'Renders a decorative separator; orientation comes from the surrounding layout.',
  },
  {
    name: 'FixedBar',
    group: 'layout',
    storyFile: 'fixed-bar',
    summary: 'Pinned top or bottom bar with safe-area padding and elevation.',
    accessibility: 'Layout chrome; place navigation landmarks inside as appropriate.',
  },
  {
    name: 'NavBar',
    group: 'layout',
    storyFile: 'nav-bar',
    summary: 'Adaptive top bar composing leading, title and actions slots.',
    accessibility: 'Top bar layout; pass a heading element as title when it heads the page.',
  },
  {
    name: 'Split',
    group: 'layout',
    storyFile: 'split',
    summary: 'Responsive desktop menu-and-content split layout.',
    accessibility:
      'Menu and content render in DOM order; useSplit exposes layout state to children that adapt across widths.',
  },
]
