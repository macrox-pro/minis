import { Badge, Banner, Card, ProseList, Stack, Subheadline, Surface, Table, Text, tv } from '@macrox-pro/minis'
import type { ReactNode } from 'react'

import { componentPath, componentsInGroup, content } from '../content'
import type { ContentBlock } from '../content/types'
import { DocsLink } from '../router'
import { CodePanel } from './lazy-code-block'
import { RichTextBlock } from './rich-text'
import { SectionHeading } from './section-heading'
import { StoryExamples } from './story-examples'

const blockVariants = tv({
  slots: {
    root: 'flex flex-col gap-space-6',
    catalogGrid: 'grid gap-space-4 sm:grid-cols-2 lg:grid-cols-3',
    catalogSection: 'flex flex-col gap-space-4',
    catalogCard: 'h-full [&>[data-slot=surface]]:h-full',
    catalogTitleLink:
      'w-fit rounded-control no-underline hover:no-underline focus-visible:ring-2 focus-visible:ring-ring',
    partLink:
      'inline-flex min-h-control-sm items-center rounded-control px-space-1 text-size-caption-1 leading-caption-1 text-muted-foreground no-underline hover:bg-secondary hover:text-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-ring',
  },
})

const styles = blockVariants()

function ComponentLinks() {
  return (
    <div className={styles.root()}>
      {content.groups.map((group) => {
        const components = componentsInGroup(group.id)
        const topLevel = components.filter(
          (component) => component.partOf == null || !components.some((parent) => parent.name === component.partOf),
        )
        return (
          <section key={group.id} className={styles.catalogSection()} aria-labelledby={`group-${group.id}`}>
            <div className="flex flex-col gap-space-1">
              <div className="flex flex-wrap items-center gap-space-2">
                <SectionHeading id={`group-${group.id}`} label={group.title}>
                  {group.title}
                </SectionHeading>
                <Badge size="sm">
                  {components.length} {content.ui.catalogCountLabel}
                </Badge>
              </div>
              <Text Component="p" className="text-muted-foreground">
                {group.purpose}
              </Text>
            </div>
            <div className={styles.catalogGrid()}>
              {topLevel.map((component) => {
                const parts = components.filter((part) => part.partOf === component.name)
                return (
                  <Card
                    key={component.name}
                    padding="md"
                    data-component={component.name}
                    className={styles.catalogCard()}
                  >
                    <div className="flex flex-col gap-space-1">
                      <DocsLink to={componentPath(component.name)} className={styles.catalogTitleLink()}>
                        <Subheadline weight="2" className="text-foreground">
                          {component.name}
                        </Subheadline>
                      </DocsLink>
                      <Text Component="p" className="text-size-caption-1 leading-caption-1 text-muted-foreground">
                        {component.summary}
                      </Text>
                    </div>
                    {parts.length ? (
                      <div className="mt-auto flex flex-col gap-space-1 border-t border-border pt-space-2">
                        <Text
                          Component="p"
                          className="text-size-caption-2 leading-caption-2 font-weight-2 text-section-header uppercase"
                        >
                          {content.ui.partsLabel}
                        </Text>
                        <ul className="m-0 flex list-none flex-col gap-space-1 p-0">
                          {parts.map((part) => (
                            <li key={part.name}>
                              <DocsLink to={componentPath(part.name)} className={styles.partLink()}>
                                {part.name}
                              </DocsLink>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </Card>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export function ContentBlockList({ blocks }: { blocks: ContentBlock[] }) {
  const nodes: ReactNode[] = blocks.map((block, index) => {
    switch (block.type) {
      case 'paragraph':
        return <RichTextBlock key={index} text={block.text} />
      case 'heading':
        return (
          <SectionHeading key={index} id={block.id} label={block.text}>
            {block.text}
          </SectionHeading>
        )
      case 'list': {
        const items = block.items.map((item, itemIndex) => (
          <li key={itemIndex}>
            <RichTextBlock text={item} className="m-0 text-size-body leading-text text-foreground" />
          </li>
        ))
        return (
          <ProseList key={index} ordered={block.ordered}>
            {items}
          </ProseList>
        )
      }
      case 'callout':
        return (
          <Banner
            key={index}
            variant="promo"
            header={
              <Subheadline weight="2" className="text-foreground">
                {block.title}
              </Subheadline>
            }
            description={
              <RichTextBlock
                text={block.text}
                className="m-0 text-size-subheadline-2 leading-subheadline-2 text-foreground"
              />
            }
          />
        )
      case 'code':
        return <CodePanel key={index} code={block.code} language={block.language} title={block.title} />
      case 'table':
        return (
          <Surface
            key={index}
            className="w-full overflow-x-auto focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            role="region"
            tabIndex={0}
            aria-label={block.caption ?? content.ui.tableLabel}
          >
            <Table>
              {block.caption ? <caption>{block.caption}</caption> : null}
              <thead>
                <tr>
                  {block.columns.map((column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="align-top">
                        <RichTextBlock
                          text={cell}
                          className="m-0 text-size-subheadline-2 leading-subheadline-2 text-foreground"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
          </Surface>
        )
      case 'stories':
        return (
          <StoryExamples
            key={index}
            storyFile={block.storyFile}
            only={block.stories.map((story) => story.exportName)}
            titles={Object.fromEntries(
              block.stories.filter((story) => story.title != null).map((story) => [story.exportName, story.title!]),
            )}
          />
        )
      case 'componentLinks':
        return <ComponentLinks key={index} />
      default:
        return null
    }
  })

  return <Stack gap="lg">{nodes}</Stack>
}
