import { describe, expect, it } from 'vitest'

import { normalizeRoutePath, resolveExternalRedirect, stripBase, toHref } from '../router'
import { componentPath, content, storybookComponentUrl, storybookStoryUrl, storySlug } from './index'
import type { ContentBlock } from './types'

function collectLinks(blocks: ContentBlock[]): string[] {
  const links: string[] = []
  const addFromText = (text: string) => {
    for (const match of text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) links.push(match[1]!)
  }
  for (const block of blocks) {
    if (block.type === 'paragraph' || block.type === 'callout') addFromText(block.text)
    else if (block.type === 'list') for (const item of block.items) addFromText(item)
    else if (block.type === 'table') for (const row of block.rows) for (const cell of row) addFromText(cell)
  }
  return links
}

describe('docs site content', () => {
  it('keeps component routes unique', () => {
    const routes = content.components.map((component) => componentPath(component.name))
    expect(new Set(routes).size).toBe(content.components.length)
  })

  it('resolves every internal content link to a real route', () => {
    const routes = new Set<string>([
      '/',
      '/getting-started/',
      '/theming/',
      '/foundations/',
      '/guides/',
      '/components/',
      ...content.components.map((component) => componentPath(component.name)),
    ])
    const links = [
      ...content.primaryNav.map((item) => item.path),
      ...Object.values(content.pages).flatMap((page) => collectLinks(page.blocks)),
    ]
    for (const link of links) {
      if (link.startsWith('http://') || link.startsWith('https://') || link.startsWith('#')) continue
      const path = normalizeRoutePath(link)
      expect(routes, `unresolved content link ${link}`).toContain(path)
    }
  })

  it('links to the deployed Storybook and Playground and derives slugged story URLs', () => {
    expect(content.storybookUrl).toBe('https://macrox-pro.github.io/minis/storybook/')
    expect(content.playgroundUrl).toBe('https://macrox-pro.github.io/minis/playground/')
    expect(storybookComponentUrl('Actions/Button')).toBe(
      'https://macrox-pro.github.io/minis/storybook/?path=/docs/actions-button--docs',
    )
    const stories = [
      { title: 'Actions/Button', name: 'WithIcon', id: 'actions-button--with-icon' },
      { title: 'Typography/Caption', name: 'Level1', id: 'typography-caption--level-1' },
      { title: 'Typography/Title', name: 'Weight2', id: 'typography-title--weight-2' },
      { title: 'Layout/NavBar', name: 'Narrow320', id: 'layout-navbar--narrow-320' },
      { title: 'Typography/Headline', name: 'AsH3', id: 'typography-headline--as-h-3' },
    ]
    for (const story of stories) {
      expect(storySlug(story.name)).toBe(story.id.split('--')[1])
      expect(storybookStoryUrl(story.title, story.name)).toBe(
        `https://macrox-pro.github.io/minis/storybook/?path=/story/${story.id}`,
      )
    }
  })
})

describe('docs router base and fallbacks', () => {
  it('strips and adds the production basepath', () => {
    expect(stripBase('/minis/components/button/', '/minis/')).toBe('/components/button/')
    expect(stripBase('/minis/', '/minis/')).toBe('/')
    expect(toHref('/components/button/', '/minis/')).toBe('/minis/components/button/')
    expect(toHref('/', '/minis/')).toBe('/minis/')
    expect(stripBase('/', '/')).toBe('/')
    expect(toHref('/getting-started/', '/')).toBe('/getting-started/')
  })

  it('keeps local dev at root and redirects nested Playground or Storybook 404s in production', () => {
    expect(resolveExternalRedirect('/playground/details', '/')).toBeNull()
    expect(resolveExternalRedirect('/minis/playground/details', '/minis/')).toBe('/minis/playground/')
    expect(resolveExternalRedirect('/minis/storybook/iframe.html', '/minis/')).toBe('/minis/storybook/')
    expect(resolveExternalRedirect('/minis/components/button/', '/minis/')).toBeNull()
  })
})
