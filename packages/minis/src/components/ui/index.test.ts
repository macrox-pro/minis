import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import * as packageExports from '@macrox-pro/minis'
import type { StepsItem } from './steps'

import {
  Button,
  ButtonGroup,
  Caption,
  Code,
  Divider,
  Headline,
  IconButton,
  LargeTitle,
  Prose,
  Blockquote,
  Subheadline,
  Text,
  Title,
  Checkbox,
  Field,
  Form,
  PinInput,
  Input,
  Radio,
  NativeSelect,
  Select,
  MultiSelect,
  Slider,
  Switch,
  Textarea,
  Accordion,
  Cell,
  List,
  Section,
  AspectRatio,
  Avatar,
  AvatarStack,
  Badge,
  Image,
  Tag,
  Empty,
  Placeholder,
  Progress,
  Steps,
  Skeleton,
  Snackbar,
  Spinner,
  ActionSheet,
  Modal,
  Popover,
  Sheet,
  Tooltip,
  Breadcrumbs,
  BreadcrumbsSeparator,
  Link,
  Pagination,
  SegmentedControl,
  Tabs,
  Tabbar,
  ProseList,
  CalendarStrip,
  Calendar,
  CalendarRange,
  DatePicker,
  DateInput,
  TimeInput,
  TimePicker,
  Timeline,
  Card,
  Surface,
  Banner,
  Table,
  Stack,
  FixedBar,
  NavBar,
  Split,
  useSplit,
  buttonVariants,
  buttonGroupVariants,
  captionVariants,
  codeVariants,
  dividerVariants,
  headlineVariants,
  iconButtonVariants,
  largeTitleVariants,
  proseVariants,
  blockquoteVariants,
  subheadlineVariants,
  textVariants,
  titleVariants,
  checkboxVariants,
  fieldVariants,
  formVariants,
  pinInputVariants,
  inputVariants,
  radioVariants,
  nativeSelectVariants,
  selectVariants,
  multiSelectVariants,
  sliderVariants,
  switchVariants,
  textareaVariants,
  accordionVariants,
  cellVariants,
  listVariants,
  sectionVariants,
  aspectRatioVariants,
  avatarVariants,
  avatarStackVariants,
  badgeVariants,
  imageVariants,
  tagVariants,
  emptyVariants,
  placeholderVariants,
  progressVariants,
  stepsVariants,
  skeletonVariants,
  snackbarVariants,
  spinnerVariants,
  actionSheetVariants,
  modalVariants,
  popoverVariants,
  sheetVariants,
  tooltipVariants,
  breadcrumbsVariants,
  linkVariants,
  paginationVariants,
  segmentedControlVariants,
  tabsVariants,
  tabbarVariants,
  proseListVariants,
  calendarStripVariants,
  calendarVariants,
  calendarRangeVariants,
  datePickerVariants,
  dateInputVariants,
  timeInputVariants,
  timePickerVariants,
  timelineVariants,
  cardVariants,
  surfaceVariants,
  bannerVariants,
  tableVariants,
  stackVariants,
  fixedBarVariants,
  navBarVariants,
  splitVariants,
} from '@macrox-pro/minis'

describe('ui barrel root exports', () => {
  it('exports every UI component and recipe from @macrox-pro/minis', () => {
    expect(typeof Button).toBe('function')
    expect(typeof ButtonGroup).toBe('function')
    expect(typeof Caption).toBe('function')
    expect(typeof Code).toBe('function')
    expect(typeof Divider).toBe('function')
    expect(typeof Headline).toBe('function')
    expect(typeof IconButton).toBe('function')
    expect(typeof LargeTitle).toBe('function')
    expect(typeof Prose).toBe('function')
    expect(typeof Blockquote).toBe('function')
    expect(typeof Subheadline).toBe('function')
    expect(typeof Text).toBe('function')
    expect(typeof Title).toBe('function')
    expect(typeof Checkbox).toBe('function')
    expect(typeof Field).toBe('function')
    expect(typeof Form).toBe('function')
    expect(typeof PinInput).toBe('function')
    expect(typeof Input).toBe('function')
    expect(typeof Radio).toBe('function')
    expect(typeof NativeSelect).toBe('function')
    expect(typeof Select).toBe('function')
    expect(typeof MultiSelect).toBe('function')
    expect(typeof Slider).toBe('function')
    expect(typeof Switch).toBe('function')
    expect(typeof Textarea).toBe('function')
    expect(typeof Accordion).toBe('function')
    expect(typeof Cell).toBe('function')
    expect(typeof List).toBe('function')
    expect(typeof Section).toBe('function')
    expect(typeof AspectRatio).toBe('function')
    expect(typeof Avatar).toBe('function')
    expect(typeof AvatarStack).toBe('function')
    expect(typeof Badge).toBe('function')
    expect(typeof Image).toBe('function')
    expect(typeof Tag).toBe('function')
    expect(typeof Empty).toBe('function')
    expect(typeof Placeholder).toBe('function')
    expect(typeof Progress).toBe('function')
    expect(typeof Steps).toBe('function')
    expect(typeof Skeleton).toBe('function')
    expect(typeof Snackbar).toBe('function')
    expect(typeof Spinner).toBe('function')
    expect(typeof ActionSheet).toBe('function')
    expect(typeof Modal).toBe('function')
    expect(typeof Popover).toBe('function')
    expect(typeof Sheet).toBe('function')
    expect(typeof Tooltip).toBe('function')
    expect(typeof Breadcrumbs).toBe('function')
    expect(typeof BreadcrumbsSeparator).toBe('function')
    expect(typeof Link).toBe('function')
    expect(typeof Pagination).toBe('function')
    expect(typeof SegmentedControl).toBe('function')
    expect(typeof Tabs).toBe('function')
    expect(typeof Tabbar).toBe('function')
    expect(typeof ProseList).toBe('function')
    expect(typeof CalendarStrip).toBe('function')
    expect(typeof Calendar).toBe('function')
    expect(typeof CalendarRange).toBe('function')
    expect(typeof DatePicker).toBe('function')
    expect(typeof DateInput).toBe('function')
    expect(typeof TimeInput).toBe('function')
    expect(typeof TimePicker).toBe('function')
    expect(typeof Timeline).toBe('function')
    expect(typeof Card).toBe('function')
    expect(typeof Surface).toBe('function')
    expect(typeof Banner).toBe('function')
    expect(typeof Table).toBe('function')
    expect(typeof Stack).toBe('function')
    expect(typeof FixedBar).toBe('function')
    expect(typeof NavBar).toBe('function')
    expect(typeof Split).toBe('function')
    expect(typeof useSplit).toBe('function')
    const item: StepsItem = { value: 'cart', title: 'Cart' }
    expect(item.value).toBe('cart')
    expect(typeof buttonVariants).toBe('function')
    expect(typeof buttonGroupVariants).toBe('function')
    expect(typeof captionVariants).toBe('function')
    expect(typeof codeVariants).toBe('function')
    expect(typeof dividerVariants).toBe('function')
    expect(typeof headlineVariants).toBe('function')
    expect(typeof iconButtonVariants).toBe('function')
    expect(typeof largeTitleVariants).toBe('function')
    expect(typeof proseVariants).toBe('function')
    expect(typeof blockquoteVariants).toBe('function')
    expect(typeof subheadlineVariants).toBe('function')
    expect(typeof textVariants).toBe('function')
    expect(typeof titleVariants).toBe('function')
    expect(typeof checkboxVariants).toBe('function')
    expect(typeof fieldVariants).toBe('function')
    expect(typeof formVariants).toBe('function')
    expect(typeof pinInputVariants).toBe('function')
    expect(typeof inputVariants).toBe('function')
    expect(typeof radioVariants).toBe('function')
    expect(typeof nativeSelectVariants).toBe('function')
    expect(typeof selectVariants).toBe('function')
    expect(typeof multiSelectVariants).toBe('function')
    expect(typeof sliderVariants).toBe('function')
    expect(typeof switchVariants).toBe('function')
    expect(typeof textareaVariants).toBe('function')
    expect(typeof accordionVariants).toBe('function')
    expect(typeof cellVariants).toBe('function')
    expect(typeof listVariants).toBe('function')
    expect(typeof sectionVariants).toBe('function')
    expect(typeof aspectRatioVariants).toBe('function')
    expect(typeof avatarVariants).toBe('function')
    expect(typeof avatarStackVariants).toBe('function')
    expect(typeof badgeVariants).toBe('function')
    expect(typeof imageVariants).toBe('function')
    expect(typeof tagVariants).toBe('function')
    expect(typeof emptyVariants).toBe('function')
    expect(typeof placeholderVariants).toBe('function')
    expect(typeof progressVariants).toBe('function')
    expect(typeof stepsVariants).toBe('function')
    expect(typeof skeletonVariants).toBe('function')
    expect(typeof snackbarVariants).toBe('function')
    expect(typeof spinnerVariants).toBe('function')
    expect(typeof actionSheetVariants).toBe('function')
    expect(typeof modalVariants).toBe('function')
    expect(typeof popoverVariants).toBe('function')
    expect(typeof sheetVariants).toBe('function')
    expect(typeof tooltipVariants).toBe('function')
    expect(typeof breadcrumbsVariants).toBe('function')
    expect(typeof linkVariants).toBe('function')
    expect(typeof paginationVariants).toBe('function')
    expect(typeof segmentedControlVariants).toBe('function')
    expect(typeof tabsVariants).toBe('function')
    expect(typeof tabbarVariants).toBe('function')
    expect(typeof proseListVariants).toBe('function')
    expect(typeof calendarStripVariants).toBe('function')
    expect(typeof calendarVariants).toBe('function')
    expect(typeof calendarRangeVariants).toBe('function')
    expect(typeof datePickerVariants).toBe('function')
    expect(typeof dateInputVariants).toBe('function')
    expect(typeof timeInputVariants).toBe('function')
    expect(typeof timePickerVariants).toBe('function')
    expect(typeof timelineVariants).toBe('function')
    expect(typeof cardVariants).toBe('function')
    expect(typeof surfaceVariants).toBe('function')
    expect(typeof bannerVariants).toBe('function')
    expect(typeof tableVariants).toBe('function')
    expect(typeof stackVariants).toBe('function')
    expect(typeof fixedBarVariants).toBe('function')
    expect(typeof navBarVariants).toBe('function')
    expect(typeof splitVariants).toBe('function')
  })
})

describe('icon policy', () => {
  const uiDir = dirname(fileURLToPath(import.meta.url))
  const packageRoot = resolve(uiDir, '../../..')
  const manifest = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8')) as {
    dependencies?: Record<string, string>
    devDependencies?: Record<string, string>
    peerDependencies?: Record<string, string>
    optionalDependencies?: Record<string, string>
    exports?: Record<string, unknown>
  }

  function sourceFiles(dir: string): string[] {
    const files: string[] = []
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry)
      if (statSync(full).isDirectory()) files.push(...sourceFiles(full))
      else if (/\.tsx?$/.test(entry) && !/\.test\.tsx?$/.test(entry)) files.push(full)
    }
    return files
  }

  it('keeps packages/minis free of icon-library dependencies and imports', () => {
    const manifestDeps = [
      ...Object.keys(manifest.dependencies ?? {}),
      ...Object.keys(manifest.devDependencies ?? {}),
      ...Object.keys(manifest.peerDependencies ?? {}),
      ...Object.keys(manifest.optionalDependencies ?? {}),
    ]
    for (const dep of manifestDeps) {
      expect(dep).not.toMatch(/icon|tabler|lucide|heroicons|phosphor|feather|iconify/i)
    }
    const iconLibraryImport =
      /from\s+['"](@tabler\/icons-react|lucide-react|react-icons|@heroicons\/|@phosphor-icons\/|phosphor-react|react-feather|@iconify\/)/i
    for (const file of sourceFiles(resolve(packageRoot, 'src'))) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(iconLibraryImport)
    }
  })

  it('keeps internal icon primitives private and out of every package export', () => {
    expect(existsSync(join(uiDir, 'icons.tsx'))).toBe(true)
    const internalIcons = [
      'CalendarIcon',
      'CheckIcon',
      'ChevronDownIcon',
      'ChevronLeftIcon',
      'ChevronRightIcon',
      'ClockIcon',
      'CloseIcon',
      'SearchIcon',
    ]
    for (const name of internalIcons) expect(packageExports).not.toHaveProperty(name)
    expect(packageExports).not.toHaveProperty('icons')
    for (const subpath of Object.keys(manifest.exports ?? {})) {
      expect(subpath).not.toMatch(/icon/i)
    }
    const rootBarrel = readFileSync(resolve(packageRoot, 'src/index.ts'), 'utf8')
    const uiBarrel = readFileSync(join(uiDir, 'index.ts'), 'utf8')
    expect(rootBarrel).not.toMatch(/from ['"]\.\/components\/ui\/icons['"]/)
    expect(uiBarrel).not.toMatch(/from ['"]\.\/icons['"]/)
  })
})
