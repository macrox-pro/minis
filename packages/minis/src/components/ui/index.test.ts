import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import * as packageExports from '@macrox-pro/minis'
import { describe, expect, it } from 'vitest'

const exportedNames = [
  'Button',
  'ButtonGroup',
  'Caption',
  'Code',
  'Divider',
  'Headline',
  'IconButton',
  'LargeTitle',
  'Prose',
  'Blockquote',
  'Subheadline',
  'Text',
  'Title',
  'Checkbox',
  'Field',
  'Form',
  'PinInput',
  'Input',
  'Radio',
  'NativeSelect',
  'Select',
  'MultiSelect',
  'ColorPicker',
  'Slider',
  'Switch',
  'Textarea',
  'Accordion',
  'Cell',
  'TreeView',
  'List',
  'Section',
  'AspectRatio',
  'Avatar',
  'AvatarStack',
  'Badge',
  'Image',
  'Tag',
  'Placeholder',
  'Progress',
  'CircularProgress',
  'Steps',
  'Skeleton',
  'Snackbar',
  'Spinner',
  'ActionSheet',
  'Modal',
  'Popover',
  'Dropdown',
  'Sheet',
  'Tooltip',
  'Breadcrumbs',
  'BreadcrumbsSeparator',
  'Link',
  'Pagination',
  'SegmentedControl',
  'Tabs',
  'Tabbar',
  'ProseList',
  'CalendarStrip',
  'Calendar',
  'CalendarRange',
  'DatePicker',
  'DateInput',
  'TimeInput',
  'TimePicker',
  'Timeline',
  'Card',
  'Surface',
  'Banner',
  'Table',
  'TableHead',
  'TableFooter',
  'Stack',
  'FixedBar',
  'NavBar',
  'Split',
  'useSplit',
  'buttonVariants',
  'buttonGroupVariants',
  'captionVariants',
  'codeVariants',
  'dividerVariants',
  'headlineVariants',
  'iconButtonVariants',
  'largeTitleVariants',
  'proseVariants',
  'blockquoteVariants',
  'subheadlineVariants',
  'textVariants',
  'titleVariants',
  'checkboxVariants',
  'fieldVariants',
  'formVariants',
  'pinInputVariants',
  'inputVariants',
  'radioVariants',
  'nativeSelectVariants',
  'selectVariants',
  'multiSelectVariants',
  'colorPickerVariants',
  'sliderVariants',
  'switchVariants',
  'textareaVariants',
  'accordionVariants',
  'cellVariants',
  'treeViewVariants',
  'listVariants',
  'sectionVariants',
  'aspectRatioVariants',
  'avatarVariants',
  'avatarStackVariants',
  'badgeVariants',
  'imageVariants',
  'tagVariants',
  'placeholderVariants',
  'progressVariants',
  'circularProgressVariants',
  'stepsVariants',
  'skeletonVariants',
  'snackbarVariants',
  'spinnerVariants',
  'actionSheetVariants',
  'modalVariants',
  'popoverVariants',
  'dropdownVariants',
  'sheetVariants',
  'tooltipVariants',
  'breadcrumbsVariants',
  'linkVariants',
  'paginationVariants',
  'segmentedControlVariants',
  'tabsVariants',
  'tabbarVariants',
  'proseListVariants',
  'calendarStripVariants',
  'calendarVariants',
  'calendarRangeVariants',
  'datePickerVariants',
  'dateInputVariants',
  'timeInputVariants',
  'timePickerVariants',
  'timelineVariants',
  'cardVariants',
  'surfaceVariants',
  'bannerVariants',
  'tableVariants',
  'tableHeadVariants',
  'tableFooterVariants',
  'stackVariants',
  'fixedBarVariants',
  'navBarVariants',
  'splitVariants',
] as const satisfies readonly (keyof typeof packageExports)[]

describe('ui barrel root exports', () => {
  it('exports the public components, hooks and recipes as functions', () => {
    const packageExportMap = new Map(Object.entries(packageExports))
    for (const name of exportedNames) {
      expect(typeof packageExportMap.get(name), name).toBe('function')
    }
  })

  it('removes the Empty component and all of its former exports', () => {
    expect(packageExports).not.toHaveProperty('Empty')
    expect(packageExports).not.toHaveProperty('emptyVariants')
    const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
    for (const path of ['src/index.ts', 'src/components/ui/index.ts']) {
      const barrel = readFileSync(join(packageRoot, path), 'utf8')
      expect(barrel, path).not.toMatch(/\b(?:Empty|EmptyProps|emptyVariants)\b/)
    }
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
