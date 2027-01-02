import { Card, Link, Skeleton, Stack, Subheadline, Surface, Tabs, Text } from '@macrox-pro/minis'
import { IconExternalLink } from '@tabler/icons-react'
import { useEffect, useState } from 'react'
import type { ComponentType, ReactNode } from 'react'

import { content, storybookStoryUrl } from '../content'
import { CodePanel } from './lazy-code-block'
import { RichText } from './rich-text'

type StoryParameters = {
  docs?: {
    description?: {
      story?: string
      component?: string
    }
  }
}

type StoryRender = (args: Record<string, unknown>, context: Record<string, unknown>) => ReactNode

type StoryMeta = {
  title?: string
  component?: ComponentType<Record<string, unknown>>
  args?: Record<string, unknown>
  render?: StoryRender
  parameters?: StoryParameters
  tags?: string[]
}

type StoryDef = {
  name?: string
  args?: Record<string, unknown>
  render?: StoryRender
  parameters?: StoryParameters
  tags?: string[]
}

type StoryModule = { default?: StoryMeta } & Record<string, unknown>

type SourcesMap = Record<string, Record<string, string>>

const storyLoaders = import.meta.glob('../../../../packages/storybook/.storybook/*.stories.tsx') as Record<
  string,
  () => Promise<unknown>
>

function loaderFor(storyFile: string): (() => Promise<unknown>) | undefined {
  const suffix = `/${storyFile}.stories.tsx`
  const key = Object.keys(storyLoaders).find((path) => path.endsWith(suffix))
  return key ? storyLoaders[key] : undefined
}

let sourcesPromise: Promise<SourcesMap> | null = null

function loadSources(): Promise<SourcesMap> {
  if (!sourcesPromise) {
    sourcesPromise = import('../generated/sources.json').then(
      (module) => (module.default ?? module) as unknown as SourcesMap,
    )
  }
  return sourcesPromise
}

function humanizeStoryName(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
}

function isStoryDef(value: unknown): value is StoryDef {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    ('render' in value || 'args' in value || 'parameters' in value || 'name' in value || 'tags' in value)
  )
}

type StoryEntry = {
  name: string
  story: StoryDef
  source: string
  description: string
}

function collectStories(
  module: StoryModule,
  sources: Record<string, string>,
  options: { only?: string[]; filterSource?: string },
): StoryEntry[] {
  const entries: StoryEntry[] = []
  for (const [name, value] of Object.entries(module)) {
    if (name === 'default' || !isStoryDef(value)) continue
    if (value.tags?.includes('!autodocs')) continue
    if (options.only && !options.only.includes(name)) continue
    const source = sources[name] ?? ''
    if (options.filterSource && !source.includes(options.filterSource)) continue
    entries.push({
      name,
      story: value,
      source,
      description: value.parameters?.docs?.description?.story ?? '',
    })
  }
  return entries
}

function StoryRuntime({ meta, story }: { meta: StoryMeta; story: StoryDef }) {
  const args = { ...meta.args, ...story.args }
  const render = story.render ?? meta.render
  if (typeof render === 'function') {
    return <>{render(args, {})}</>
  }
  const Component = meta.component
  if (Component) {
    return <Component {...args} />
  }
  return null
}

function ExampleCard({ entry, meta, title }: { entry: StoryEntry; meta: StoryMeta; title?: string }) {
  const displayTitle = title ?? (entry.name === 'Default' ? 'Default' : humanizeStoryName(entry.name))
  const preview = (
    <Surface className="relative overflow-x-auto bg-background p-space-4">
      <StoryRuntime meta={meta} story={entry.story} />
    </Surface>
  )
  const code = entry.source ? (
    <CodePanel code={entry.source} title={content.ui.sourceLabel} language="tsx" />
  ) : (
    <Text className="text-muted-foreground">{content.ui.noSource}</Text>
  )

  return (
    <Card padding="md" data-story={entry.name}>
      <Stack gap="md">
        <Stack direction="row" gap="sm" align="center" justify="between" className="flex-wrap">
          <Subheadline weight="2">{displayTitle}</Subheadline>
          {meta.title ? (
            <Link
              href={storybookStoryUrl(meta.title, entry.name)}
              target="_blank"
              rel="noreferrer"
              after={<IconExternalLink aria-hidden="true" />}
              className="text-size-caption-1 leading-caption-1"
            >
              {content.ui.storybookStory}
            </Link>
          ) : null}
        </Stack>
        {entry.description ? (
          <Text className="text-muted-foreground">
            <RichText text={entry.description} />
          </Text>
        ) : null}
        <Tabs
          aria-label={`${displayTitle} ${content.ui.exampleTabsLabel}`}
          defaultValue="preview"
          items={[
            { value: 'preview', label: content.ui.preview, content: preview },
            { value: 'code', label: content.ui.code, content: code },
          ]}
        />
      </Stack>
    </Card>
  )
}

export function StoryExamples({
  storyFile,
  only,
  filterSource,
  titles,
}: {
  storyFile: string
  only?: string[]
  filterSource?: string
  titles?: Record<string, string>
}) {
  const loaderMissing = !loaderFor(storyFile)
  const [state, setState] = useState<
    | { status: 'loading'; file: string }
    | { status: 'error'; file: string; message: string }
    | { status: 'ready'; file: string; meta: StoryMeta; stories: StoryEntry[] }
  >({ status: 'loading', file: storyFile })

  useEffect(() => {
    const loader = loaderFor(storyFile)
    if (!loader) return undefined
    let cancelled = false
    Promise.all([loader(), loadSources()])
      .then(([moduleValue, allSources]) => {
        if (cancelled) return
        const module = moduleValue as StoryModule
        const meta = module.default ?? {}
        const sources = allSources[storyFile] ?? {}
        setState({
          status: 'ready',
          file: storyFile,
          meta,
          stories: collectStories(module, sources, { only, filterSource }),
        })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setState({
          status: 'error',
          file: storyFile,
          message: error instanceof Error ? error.message : String(error),
        })
      })
    return () => {
      cancelled = true
    }
  }, [storyFile, filterSource, only])

  if (loaderMissing) {
    return (
      <Surface variant="subtle" className="p-space-4" role="alert">
        <Text>{`Missing story module: ${storyFile}`}</Text>
      </Surface>
    )
  }

  if (state.file !== storyFile || state.status === 'loading') {
    return (
      <Stack gap="lg" aria-busy="true">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-16 w-full" />
      </Stack>
    )
  }

  if (state.status === 'error') {
    return (
      <Surface variant="subtle" className="p-space-4" role="alert">
        <Text>{state.message}</Text>
      </Surface>
    )
  }

  if (!state.stories.length) {
    return (
      <Surface variant="subtle" className="p-space-4">
        <Text className="text-muted-foreground">No examples are available for this section.</Text>
      </Surface>
    )
  }

  return (
    <Stack gap="lg" data-story-file={storyFile}>
      {state.stories.map((entry) => (
        <ExampleCard key={entry.name} entry={entry} meta={state.meta} title={titles?.[entry.name]} />
      ))}
    </Stack>
  )
}
