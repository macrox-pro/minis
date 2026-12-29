import { describe, expect, it } from 'vitest'

import minisPackage from '../../../../packages/minis/package.json'
import { MINIS_VERSION } from '../version'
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
  it('reads the package version from packages/minis/package.json as the single source', () => {
    expect(MINIS_VERSION).toBe(minisPackage.version)
    expect(MINIS_VERSION).toMatch(/^\d+\.\d+\.\d+/)
  })

  it('has every required section, nine locked groups and unique component routes', () => {
    const labels = content.primaryNav.map((item) => item.label)
    expect(labels).toEqual(['Getting started', 'Theming and tokens', 'Foundations', 'Catalog', 'Guides'])
    expect(content.groups).toHaveLength(9)
    expect(content.groups.map((group) => group.title)).toEqual([
      'Typography',
      'Actions',
      'Forms',
      'Collections',
      'Display',
      'Feedback',
      'Overlays',
      'Navigation (in-app)',
      'Layout',
    ])
    expect(new Set(content.components.map((component) => component.name)).size).toBe(content.components.length)
    expect(new Set(content.components.map((component) => componentPath(component.name))).size).toBe(
      content.components.length,
    )
    expect(content.components.length).toBe(70)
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

  it('links to the deployed Storybook and Playground and derives Storybook story URLs', () => {
    expect(content.storybookUrl).toBe('https://macrox-pro.github.io/minis/storybook/')
    expect(content.playgroundUrl).toBe('https://macrox-pro.github.io/minis/playground/')
    expect(storybookComponentUrl('Actions/Button')).toBe(
      'https://macrox-pro.github.io/minis/storybook/?path=/docs/actions-button--docs',
    )
    expect(storybookStoryUrl('Actions/Button', 'WithIcon')).toBe(
      'https://macrox-pro.github.io/minis/storybook/?path=/story/actions-button--with-icon',
    )
  })

  it('derives Storybook story IDs with letter and digit boundaries', () => {
    expect(storybookStoryUrl('Typography/Caption', 'Level1')).toBe(
      'https://macrox-pro.github.io/minis/storybook/?path=/story/typography-caption--level-1',
    )
    expect(storybookStoryUrl('Typography/Title', 'Weight2')).toBe(
      'https://macrox-pro.github.io/minis/storybook/?path=/story/typography-title--weight-2',
    )
    expect(storybookStoryUrl('Layout/NavBar', 'Narrow320')).toBe(
      'https://macrox-pro.github.io/minis/storybook/?path=/story/layout-navbar--narrow-320',
    )
    expect(storybookStoryUrl('Typography/Headline', 'AsH3')).toBe(
      'https://macrox-pro.github.io/minis/storybook/?path=/story/typography-headline--as-h-3',
    )
    expect(storySlug('Level1')).toBe('level-1')
    expect(storySlug('Weight2')).toBe('weight-2')
    expect(storySlug('Narrow320')).toBe('narrow-320')
    expect(storySlug('AsH3')).toBe('as-h-3')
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
