import { Stack, Subheadline, Surface, Table, Text, Title, tv } from '@macrox-pro/minis'
import type { ReactNode } from 'react'

import { componentPath, componentsInGroup, content } from '../content'
import type { ContentBlock } from '../content/types'
import { DocsLink } from '../router'
import { CodeBlock } from './code-block'
import { RichTextBlock } from './rich-text'
import { StoryExamples } from './story-examples'

const blockVariants = tv({
  slots: {
    root: 'flex flex-col gap-space-4',
    list: 'm-0 flex list-disc flex-col gap-space-2 pl-space-5 text-size-body leading-text text-foreground',
    orderedList: 'list-decimal',
    callout: 'flex flex-col gap-space-1',
    calloutTitle: 'text-foreground',
    catalogGrid: 'grid gap-space-3 sm:grid-cols-2 lg:grid-cols-3',
    catalogCard:
      'flex h-full flex-col gap-space-1 p-space-3 text-foreground no-underline transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring',
    catalogSection: 'flex flex-col gap-space-3',
    catalogCardName: 'text-foreground',
  },
})

const styles = blockVariants()

function ComponentLinks() {
  return (
    <div className={styles.root()}>
      {content.groups.map((group) => {
        const components = componentsInGroup(group.id)
        return (
          <section key={group.id} id={`group-${group.id}`} className={styles.catalogSection()}>
            <div className="flex flex-col gap-space-1">
              <Title level="2">{group.title}</Title>
              <Text className="text-muted-foreground">{group.purpose}</Text>
            </div>
            <div className={styles.catalogGrid()}>
              {components.map((component) => (
                <DocsLink key={component.name} to={componentPath(component.name)} className="no-underline">
                  <Surface variant="surface" className={styles.catalogCard()}>
                    <Subheadline weight="2" className={styles.catalogCardName()}>
                      {component.name}
                    </Subheadline>
                    <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground">
                      {component.summary}
                    </Text>
                  </Surface>
                </DocsLink>
              ))}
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
          <Title key={index} level="2" id={block.id}>
            {block.text}
          </Title>
        )
      case 'list': {
        const items = block.items.map((item, itemIndex) => (
          <li key={itemIndex}>
            <RichTextBlock text={item} className="m-0 text-size-body leading-text text-foreground" />
          </li>
        ))
        return block.ordered ? (
          <ol key={index} className={`${styles.list()} ${styles.orderedList()}`}>
            {items}
          </ol>
        ) : (
          <ul key={index} className={styles.list()}>
            {items}
          </ul>
        )
      }
      case 'callout':
        return (
          <Surface key={index} variant="subtle" className={styles.callout()}>
            <Subheadline weight="2" className={styles.calloutTitle()}>
              {block.title}
            </Subheadline>
            <RichTextBlock
              text={block.text}
              className="m-0 text-size-subheadline-2 leading-subheadline-2 text-foreground"
            />
          </Surface>
        )
      case 'code':
        return <CodeBlock key={index} code={block.code} language={block.language} title={block.title} />
      case 'table':
        return (
          <div key={index} className="w-full overflow-x-auto">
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
          </div>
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

  return <Stack gap="md">{nodes}</Stack>
}
