/** Stable identifier of one of the ten locked catalog groups. */
export type CatalogGroupId =
  | 'typography'
  | 'actions'
  | 'forms'
  | 'date-time'
  | 'collections'
  | 'display'
  | 'feedback'
  | 'overlays'
  | 'navigation'
  | 'layout'

export type CatalogGroup = {
  id: CatalogGroupId
  /** Title from the locked catalog taxonomy. */
  title: string
  /** Primary purpose from the locked catalog taxonomy. */
  purpose: string
}

export type ComponentContent = {
  /** Public component export name from `@macrox-pro/minis`. */
  name: string
  group: CatalogGroupId
  /** Story module basename under packages/storybook/.storybook, without `.stories.tsx`. */
  storyFile: string
  /** Short English summary shown on catalog cards and component pages. */
  summary: string
  /** Keyboard, ARIA and focus behavior worth calling out on the component page. */
  accessibility?: string
  /** Set when a component part is documented on another component's page. */
  partOf?: string
}

export type CodeBlock = {
  type: 'code'
  language: string
  code: string
  title?: string
}

export type ContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string; id: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'callout'; title: string; text: string }
  | CodeBlock
  | { type: 'table'; columns: string[]; rows: string[][]; caption?: string }
  | {
      type: 'stories'
      storyFile: string
      stories: Array<{ exportName: string; title?: string }>
    }
  | { type: 'componentLinks'; group?: CatalogGroupId }

export type DocPageContent = {
  slug: string
  title: string
  description: string
  blocks: ContentBlock[]
}

export type PrimaryNavItem = {
  id: 'getting-started' | 'theming' | 'foundations' | 'catalog' | 'guides'
  label: string
  path: string
}

export type SiteContent = {
  locale: string
  siteName: string
  title: string
  tagline: string
  repositoryUrl: string
  storybookUrl: string
  playgroundUrl: string
  primaryNav: PrimaryNavItem[]
  catalog: {
    label: string
    path: string
    groupsTitle: string
  }
  links: {
    storybook: string
    playground: string
  }
  ui: {
    developmentNotice: string
    skipToContent: string
    navigationLabel: string
    openMenu: string
    closeMenu: string
    versionLabel: string
    themeLabel: string
    themeAuto: string
    themeLight: string
    themeDark: string
    preview: string
    code: string
    exampleTabsLabel: string
    linkToHeading: string
    noSource: string
    partsLabel: string
    copy: string
    copied: string
    copyLabel: string
    codeLabel: string
    tableLabel: string
    sourceLabel: string
    storybookStory: string
    onThisPage: string
    componentSource: string
    propsTitle: string
    propsInherited: string
    propsEmpty: string
    propsName: string
    propsType: string
    propsDefault: string
    propsDescription: string
    examplesTitle: string
    accessibilityTitle: string
    subcomponentsTitle: string
    relatedTitle: string
    previous: string
    next: string
    home: string
    componentNotFound: string
    pageNotFound: string
    backToDocs: string
    externalLinksTitle: string
    catalogCountLabel: string
    storybookLinkLabel: string
    playgroundLinkLabel: string
    groupLabel: string
    propRequired: string
  }
  pages: {
    home: DocPageContent
    'getting-started': DocPageContent
    theming: DocPageContent
    foundations: DocPageContent
    guides: DocPageContent
    catalog: DocPageContent
  }
  groups: CatalogGroup[]
  components: ComponentContent[]
}
