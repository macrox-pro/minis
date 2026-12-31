import { en } from './en/site'
import type { SiteContent } from './types'

const locales: Record<string, SiteContent> = {
  en,
}

/** Default locale content. Future locales can add records keyed by locale code. */
export const content: SiteContent = en

export function getContent(locale = 'en'): SiteContent {
  return locales[locale] ?? content
}

export function catalogGroups(): SiteContent['groups'] {
  return content.groups
}

export function documentTitleForRoute(route: string): string {
  if (route === '/') return content.title
  for (const page of Object.values(content.pages)) {
    if (page.slug && route === `/${page.slug}/`) return `${page.title} — ${content.siteName}`
  }
  const componentMatch = route.match(/^\/components\/([^/]+)\/$/)
  if (componentMatch?.[1]) {
    const entry = componentBySlug(decodeURIComponent(componentMatch[1]))
    if (entry) return `${entry.name} — ${content.siteName}`
  }
  return `${content.ui.pageNotFound} — ${content.siteName}`
}

export function componentByName(name: string): SiteContent['components'][number] | undefined {
  return content.components.find((component) => component.name === name)
}

export function componentBySlug(slug: string): SiteContent['components'][number] | undefined {
  return content.components.find((component) => componentSlug(component.name) === slug)
}

export function componentsInGroup(groupId: string): SiteContent['components'] {
  return content.components.filter((component) => component.group === groupId)
}

export function componentSlug(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

export function componentPath(name: string): string {
  return `/components/${componentSlug(name)}/`
}

export function storybookComponentUrl(title: string): string {
  return `${content.storybookUrl}?path=/docs/${storyTitleSlug(title)}--docs`
}

export function storybookStoryUrl(title: string, storyName: string): string {
  return `${content.storybookUrl}?path=/story/${storyTitleSlug(title)}--${storySlug(storyName)}`
}

export function storyTitleSlug(title: string): string {
  return title
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
}

export function storySlug(name: string): string {
  // Storybook derives the default story name from the export name with
  // startCase-like boundaries (including letter/digit boundaries such as
  // `Level1` -> `Level 1` and `AsH3` -> `As H 3`) before sanitizing to an ID.
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/([A-Za-z])([0-9])/g, '$1-$2')
    .replace(/([0-9])([A-Za-z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
}
