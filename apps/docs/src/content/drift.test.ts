// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { content, storySlug, storyTitleSlug } from './index'
import { components, groups } from './en/catalog'
import {
  buildGeneratedContent,
  readLockedGroups,
  validateCatalog,
  type GeneratedContent,
} from '../../scripts/content-lib.ts'

const here = dirname(fileURLToPath(import.meta.url))
const docsRoot = resolve(here, '../..')

describe('docs content source of truth', () => {
  it('matches public exports, locked groups, stories and TypeScript props without drift', async () => {
    const generated = await buildGeneratedContent(resolve(docsRoot, '../..'))
    const locked = readLockedGroups(resolve(docsRoot, '../..'))
    expect(locked.map((group) => group.title)).toEqual([
      'Typography',
      'Actions',
      'Forms',
      'Date and Time',
      'Collections',
      'Display',
      'Feedback',
      'Overlays',
      'Navigation',
      'Layout',
    ])
    expect(components).toHaveLength(80)
    expect(groups.map((group) => components.filter((component) => component.group === group.id).length)).toEqual([
      10, 5, 14, 7, 6, 10, 5, 8, 7, 8,
    ])
    expect(components.map((component) => component.name)).toEqual([
      'LargeTitle',
      'Title',
      'Headline',
      'Subheadline',
      'Text',
      'Caption',
      'Prose',
      'ProseList',
      'Blockquote',
      'Code',
      'Button',
      'IconButton',
      'ButtonGroup',
      'Toggle',
      'ToggleGroup',
      'Form',
      'Field',
      'Label',
      'Input',
      'Textarea',
      'PinInput',
      'Checkbox',
      'Radio',
      'Switch',
      'NativeSelect',
      'Select',
      'MultiSelect',
      'ColorPicker',
      'Slider',
      'CalendarStrip',
      'Calendar',
      'CalendarRange',
      'DatePicker',
      'DateInput',
      'TimeInput',
      'TimePicker',
      'List',
      'Cell',
      'TreeView',
      'Accordion',
      'Timeline',
      'Steps',
      'Avatar',
      'AvatarStack',
      'Image',
      'AspectRatio',
      'Badge',
      'Tag',
      'Banner',
      'Table',
      'TableHead',
      'TableFooter',
      'Spinner',
      'Progress',
      'CircularProgress',
      'Skeleton',
      'Placeholder',
      'Modal',
      'Sheet',
      'ActionSheet',
      'Popover',
      'Tooltip',
      'Dropdown',
      'Snackbar',
      'SnackbarProvider',
      'Tabs',
      'Tabbar',
      'SegmentedControl',
      'Breadcrumbs',
      'BreadcrumbsSeparator',
      'Pagination',
      'Link',
      'Stack',
      'Surface',
      'Card',
      'Section',
      'Divider',
      'FixedBar',
      'NavBar',
      'Split',
    ])
    expect(validateCatalog({ groups, components }, generated, locked)).toEqual([])
    for (const component of components.filter((entry) => entry.partOf == null)) {
      const group = groups.find((entry) => entry.id === component.group)!
      expect(generated.storyMeta[component.storyFile]?.title).toBe(`${group.title}/${component.name}`)
    }
  })

  it('keeps committed generated files in sync with the source pipeline', async () => {
    const generated = await buildGeneratedContent(resolve(docsRoot, '../..'))
    const committedProps = JSON.parse(readFileSync(resolve(docsRoot, 'src/generated/props.json'), 'utf8')) as unknown
    const committedSources = JSON.parse(
      readFileSync(resolve(docsRoot, 'src/generated/sources.json'), 'utf8'),
    ) as unknown
    const committedMeta = JSON.parse(
      readFileSync(resolve(docsRoot, 'src/generated/story-meta.json'), 'utf8'),
    ) as unknown
    const expectedMeta = storyMetaOutput(generated)
    expect(committedProps).toEqual(generated.props)
    expect(committedSources).toEqual(generated.sources)
    expect(committedMeta).toEqual(expectedMeta)
  })

  it('extracts real TypeScript props for representative components', async () => {
    const generated = await buildGeneratedContent(resolve(docsRoot, '../..'))
    const button = generated.props['Button']
    expect(button?.propsType).toBe('ButtonProps')
    expect(button?.inherits).toContain("ComponentProps<'button'>")
    expect(button?.props.map((prop) => prop.name)).toContain('variant')
    expect(button?.props.map((prop) => prop.name)).toContain('loading')
    expect(button?.props.find((prop) => prop.name === 'size')?.type).toBe("'sm' | 'md' | 'lg'")
    expect(button?.props.find((prop) => prop.name === 'size')?.defaultValue).toBe("'md'")
    expect(button?.props.map((prop) => prop.name)).not.toContain('pressed')
    expect(button?.props.map((prop) => prop.name)).not.toContain('defaultPressed')
    expect(button?.props.map((prop) => prop.name)).not.toContain('onPressedChange')

    const buttonGroup = generated.props['ButtonGroup']
    expect(buttonGroup?.props.map((prop) => prop.name)).not.toContain('value')
    expect(buttonGroup?.props.map((prop) => prop.name)).not.toContain('toggleMode')

    const spinner = generated.props['Spinner']
    expect(spinner?.props.map((prop) => prop.name)).not.toContain('center')
    expect(spinner?.props.map((prop) => prop.name)).not.toContain('stateIcon')

    const calendar = generated.props['Calendar']
    expect(calendar?.props.map((prop) => prop.name)).toEqual(
      expect.arrayContaining(['value', 'locale', 'minDate', 'dayTypes']),
    )
    expect(calendar?.props.find((prop) => prop.name === 'value')?.type).toBe('Date | null')

    const switchDoc = generated.props['Switch']
    expect(switchDoc?.props.map((prop) => prop.name)).toContain('onCheckedChange')
    expect(switchDoc?.props.map((prop) => prop.name)).not.toContain('checked-unsupported')

    const select = generated.props['Select']
    expect(select?.props.map((prop) => prop.name)).toContain('createOption')
    expect(select?.props.map((prop) => prop.name)).toContain('editable')

    const multiSelect = generated.props['MultiSelect']
    expect(multiSelect?.props.map((prop) => prop.name)).toContain('chipsPlacement')
    expect(multiSelect?.props.map((prop) => prop.name)).toContain('renderSummary')

    const separator = generated.props['BreadcrumbsSeparator']
    expect(separator?.propsType).toBe('BreadcrumbsSeparatorProps')
    expect(separator?.props.map((prop) => prop.name)).toContain('divider')
  })
})

function storyMetaOutput(generated: GeneratedContent) {
  return Object.fromEntries(
    Object.entries(generated.storyMeta).map(([file, meta]) => [
      file,
      {
        title: meta.title,
        stories: meta.stories.map(({ name, description, hidden }) => ({ name, description, hidden })),
      },
    ]),
  )
}

describe('Storybook deep-link IDs', () => {
  it('points every generated component and story link at an existing Storybook entry', async () => {
    const indexFile = resolve(docsRoot, '../../storybook-static/index.json')
    expect(existsSync(indexFile), 'Run yarn build:storybook before the docs drift tests').toBe(true)
    const entries = (JSON.parse(readFileSync(indexFile, 'utf8')) as { entries: Record<string, unknown> }).entries
    const generated = await buildGeneratedContent(resolve(docsRoot, '../..'))
    const missing: string[] = []
    for (const component of components) {
      const meta = generated.storyMeta[component.storyFile]
      if (!meta) continue
      const kindId = storyTitleSlug(meta.title)
      if (!(kindId + '--docs' in entries)) missing.push(kindId + '--docs')
      for (const story of meta.stories) {
        if (story.hidden) continue
        const id = `${kindId}--${storySlug(story.name)}`
        if (!(id in entries)) missing.push(id)
      }
    }
    expect(missing).toEqual([])
    expect(content.components.length).toBe(components.length)
  })
})
