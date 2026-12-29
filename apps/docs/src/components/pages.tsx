import {
  Banner,
  Breadcrumbs,
  Card,
  Code,
  LargeTitle,
  Link as MinisLink,
  Subheadline,
  Text,
  Title,
  tv,
} from '@macrox-pro/minis'
import type { ReactNode } from 'react'

import {
  componentBySlug,
  componentPath,
  componentSlug,
  componentsInGroup,
  content,
  storybookComponentUrl,
} from '../content'
import type { DocPageContent } from '../content/types'
import storyMetaJson from '../generated/story-meta.json'
import { DocsLink, toHref } from '../router'
import { ContentBlockList } from './content-blocks'
import { PropsReference, getPropsDoc } from './props-reference'
import { RichText, RichTextBlock } from './rich-text'
import { StoryExamples } from './story-examples'

type StoryMetaData = Record<
  string,
  { title: string; stories: Array<{ name: string; description: string; hidden: boolean }> }
>

const storyMeta = storyMetaJson as unknown as StoryMetaData

const pageVariants = tv({
  slots: {
    page: 'flex flex-col gap-space-6',
    header: 'flex flex-col gap-space-2',
    nested: 'flex flex-col gap-space-3',
    componentHeader: 'flex flex-col gap-space-3',
    metaRow: 'flex flex-wrap items-center gap-x-space-4 gap-y-space-2',
    sourceCode: 'font-mono text-size-caption-1 leading-caption-1 text-foreground',
    section: 'flex flex-col gap-space-4',
    pager: 'flex flex-col justify-between gap-space-3 border-t border-border pt-space-4 sm:flex-row',
    relatedList: 'm-0 flex list-none flex-wrap gap-space-2 p-0',
    relatedLink:
      'inline-flex rounded-control border border-border bg-surface px-space-2 py-space-1 text-size-subheadline-2 leading-subheadline-2 text-foreground no-underline hover:bg-secondary hover:no-underline focus-visible:ring-2 focus-visible:ring-ring',
  },
})

const styles = pageVariants()

export function DocPage({ page }: { page: DocPageContent }) {
  return (
    <article className={styles.page({ className: 'max-w-3xl' })}>
      <header className={styles.header()}>
        <LargeTitle>{page.title}</LargeTitle>
        <Text Component="p" className="text-muted-foreground">
          {page.description}
        </Text>
      </header>
      <ContentBlockList blocks={page.blocks} />
    </article>
  )
}

function PagerLink({ to, label, title }: { to: string; label: string; title: string }) {
  return (
    <DocsLink to={to} className="group block min-w-0 no-underline hover:no-underline focus-visible:rounded-surface">
      <Card padding="sm" className="h-full transition-shadow group-hover:shadow-elevated">
        <Text className="text-size-caption-2 leading-caption-2 text-muted-foreground">{label}</Text>
        <Text weight="2" className="text-size-subheadline-2 leading-subheadline-2 text-foreground">
          {title}
        </Text>
      </Card>
    </DocsLink>
  )
}

function RelatedEntry({ name, summary }: { name: string; summary: string }) {
  return (
    <li>
      <DocsLink to={componentPath(name)} className={styles.relatedLink()}>
        {name}
      </DocsLink>
      <span className="sr-only">: {summary}</span>
    </li>
  )
}

export function ComponentPage({ slug }: { slug: string }) {
  const entry = componentBySlug(slug)
  if (!entry) return <NotFoundPage />
  const group = content.groups.find((item) => item.id === entry.group)
  const propsDoc = getPropsDoc(entry.name)
  const storyTitle = storyMeta[entry.storyFile]?.title
  const storybookUrl = storyTitle ? storybookComponentUrl(storyTitle) : content.storybookUrl
  const groupComponents = componentsInGroup(entry.group)
  const relatedParts = content.components.filter((component) => component.partOf === entry.name)
  const parent = entry.partOf ? content.components.find((component) => component.name === entry.partOf) : undefined
  const groupList = groupComponents.filter((component) => component.partOf == null)
  const groupIndex = groupList.findIndex((component) => component.name === entry.name)
  const previous = groupIndex > 0 ? groupList[groupIndex - 1] : undefined
  const next = groupIndex !== -1 && groupIndex < groupList.length - 1 ? groupList[groupIndex + 1] : undefined

  const breadcrumbItems = [
    { label: content.ui.home, href: toHref('/') },
    { label: content.catalog.label, href: toHref(content.catalog.path) },
    ...(group ? [{ label: group.title, href: toHref(`${content.catalog.path}#group-${group.id}`) }] : []),
    { label: entry.name },
  ]

  return (
    <article className={styles.page({ className: 'max-w-5xl' })} data-component={entry.name}>
      <header className={styles.componentHeader()}>
        <Breadcrumbs items={breadcrumbItems} />
        <LargeTitle>{entry.name}</LargeTitle>
        <Text Component="p" className="text-size-headline leading-headline text-muted-foreground">
          {entry.summary}
        </Text>
        <div className={styles.metaRow()}>
          <MinisLink
            href={storybookUrl}
            target="_blank"
            rel="noreferrer"
            className="text-size-subheadline-2 leading-subheadline-2"
          >
            {content.ui.storybookLinkLabel}
          </MinisLink>
          {propsDoc ? (
            <Text Component="p" className="text-size-caption-1 leading-caption-1 text-muted-foreground">
              {content.ui.componentSource}:{' '}
              <MinisLink
                href={`${content.repositoryUrl}/blob/main/${propsDoc.sourceFile}`}
                target="_blank"
                rel="noreferrer"
              >
                <Code className={styles.sourceCode()}>{propsDoc.sourceFile}</Code>
              </MinisLink>
            </Text>
          ) : null}
        </div>
      </header>

      {entry.accessibility ? (
        <Banner
          variant="promo"
          header={
            <Subheadline weight="2" className="text-foreground">
              {content.ui.accessibilityTitle}
            </Subheadline>
          }
          description={
            <RichTextBlock
              text={entry.accessibility}
              className="m-0 text-size-subheadline-2 leading-subheadline-2 text-foreground"
            />
          }
        />
      ) : null}

      {parent ? (
        <div className={styles.nested()}>
          <Text Component="p" className="text-muted-foreground">
            {content.ui.relatedTitle}:{' '}
            <DocsLink to={componentPath(parent.name)} className="underline underline-offset-2">
              {parent.name}
            </DocsLink>
          </Text>
        </div>
      ) : null}

      <PropsReference component={entry.name} />

      <section id="examples" className={styles.section()}>
        <Title level="2">{content.ui.examplesTitle}</Title>
        <StoryExamples storyFile={entry.storyFile} filterSource={entry.partOf ? entry.name : undefined} />
      </section>

      {relatedParts.length ? (
        <section className={styles.section()}>
          <Title level="2">{content.ui.subcomponentsTitle}</Title>
          <ul className={styles.relatedList()}>
            {relatedParts.map((part) => (
              <RelatedEntry key={part.name} name={part.name} summary={part.summary} />
            ))}
          </ul>
        </section>
      ) : null}

      {previous || next ? (
        <nav aria-label={`${entry.name} navigation`} className={styles.pager()}>
          {previous ? (
            <PagerLink to={componentPath(previous.name)} label={content.ui.previous} title={previous.name} />
          ) : (
            <span />
          )}
          {next ? <PagerLink to={componentPath(next.name)} label={content.ui.next} title={next.name} /> : null}
        </nav>
      ) : null}
    </article>
  )
}

export function NotFoundPage() {
  return (
    <article className={styles.page({ className: 'max-w-3xl' })}>
      <header className={styles.header()}>
        <LargeTitle>{content.ui.pageNotFound}</LargeTitle>
        <Text Component="p" className="text-muted-foreground">
          <RichText text={content.ui.componentNotFound} />
        </Text>
      </header>
      <DocsLink to="/" className={styles.relatedLink()}>
        {content.ui.backToDocs}
      </DocsLink>
    </article>
  )
}

export function renderPage(route: string): ReactNode {
  if (route === '/') return <DocPage page={content.pages.home} />
  for (const page of Object.values(content.pages)) {
    if (page.slug && route === `/${page.slug}/`) return <DocPage page={page} />
  }
  const componentMatch = route.match(/^\/components\/([^/]+)\/$/)
  if (componentMatch?.[1]) {
    const entry = componentBySlug(decodeURIComponent(componentMatch[1]))
    if (entry) return <ComponentPage slug={componentSlug(entry.name)} />
    return <NotFoundPage />
  }
  if (route === content.catalog.path) return <DocPage page={content.pages.catalog} />
  return <NotFoundPage />
}
