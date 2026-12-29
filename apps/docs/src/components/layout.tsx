import { Badge, Button, Divider, IconButton, Link, Stack, Surface, Text, tv } from '@macrox-pro/minis'
import type { MinisColorScheme } from '@macrox-pro/minis'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { componentPath, componentsInGroup, content } from '../content'
import { DocsLink } from '../router'
import { MINIS_VERSION } from '../version'

const layoutVariants = tv({
  slots: {
    root: 'min-h-dvh bg-background text-foreground',
    skip: 'sr-only focus:not-sr-only focus:absolute focus:top-space-2 focus:left-space-2 focus:z-50 focus:rounded-control focus:bg-primary focus:px-space-3 focus:py-space-2 focus:text-primary-foreground',
    header: 'sticky top-0 z-30 border-b border-border bg-header pt-safe-top',
    headerInner: 'mx-auto flex max-w-7xl flex-wrap items-center gap-x-space-4 gap-y-space-2 px-space-4 py-space-3',
    brand: 'flex min-w-0 items-center gap-space-2 text-foreground no-underline hover:no-underline',
    brandName: 'text-size-subheadline-1 leading-subheadline-1 font-weight-2',
    headerActions: 'ml-auto flex-wrap',
    body: 'mx-auto flex max-w-7xl flex-col gap-space-6 px-space-4 py-space-6 md:flex-row md:items-start',
    sidebar:
      'w-full shrink-0 p-space-4 md:sticky md:top-24 md:block md:max-h-[calc(100dvh-7rem)] md:w-64 md:overflow-y-auto',
    main: 'min-w-0 flex-1',
    navSection: 'flex flex-col gap-space-2',
    navList: 'm-0 flex list-none flex-col gap-space-1 p-0',
    navLink:
      'flex items-center rounded-control px-space-2 py-space-2 text-size-subheadline-2 leading-subheadline-2 text-foreground no-underline hover:bg-secondary hover:no-underline focus-visible:ring-2 focus-visible:ring-ring',
    navLinkActive: 'bg-secondary font-weight-2 text-foreground',
    group: 'rounded-control',
    groupSummary:
      'flex cursor-pointer list-none items-center justify-between gap-space-2 rounded-control px-space-2 py-space-1 text-size-subheadline-2 leading-subheadline-2 font-weight-2 text-foreground hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring',
    groupList: 'm-0 mt-space-1 flex list-none flex-col gap-space-1 border-l border-border pl-space-2',
    groupLink:
      'block rounded-control px-space-2 py-space-1 text-size-caption-1 leading-caption-1 text-muted-foreground no-underline hover:bg-secondary hover:text-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-ring',
    groupLinkActive: 'bg-secondary font-weight-2 text-foreground',
  },
})

const styles = layoutVariants()

type SidebarNavProps = {
  route: string
  onNavigate?: () => void
}

function CatalogGroupNav({ groupId, route, onNavigate }: { groupId: string; route: string; onNavigate?: () => void }) {
  const group = content.groups.find((item) => item.id === groupId)
  const components = componentsInGroup(groupId)
  const active = components.some((component) => route === componentPath(component.name))
  const [toggled, setToggled] = useState<{ route: string; open: boolean } | null>(null)
  const open = toggled?.route === route ? toggled.open : active

  if (!group) return null

  return (
    <details
      className={styles.group()}
      open={open}
      onToggle={(event) => setToggled({ route, open: event.currentTarget.open })}
    >
      <summary className={styles.groupSummary()}>
        <span>{group.title}</span>
        <Badge size="sm" className="bg-secondary text-muted-foreground">
          {components.length}
        </Badge>
      </summary>
      <ul className={styles.groupList()}>
        {components.map((component) => {
          const isCurrent = route === componentPath(component.name)
          return (
            <li key={component.name}>
              <DocsLink
                to={componentPath(component.name)}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={onNavigate}
                className={`${styles.groupLink()}${isCurrent ? ` ${styles.groupLinkActive()}` : ''}`}
              >
                {component.name}
              </DocsLink>
            </li>
          )
        })}
      </ul>
    </details>
  )
}

export function SidebarNav({ route, onNavigate }: SidebarNavProps) {
  return (
    <nav id="docs-sidebar-nav" aria-label={content.ui.navigationLabel} className={styles.navSection()}>
      <ul className={styles.navList()}>
        {content.primaryNav.map((item) => {
          const active = route === item.path
          const sectionActive = item.id === 'catalog' && route.startsWith('/components/')
          return (
            <li key={item.id}>
              <DocsLink
                to={item.path}
                aria-current={active ? 'page' : undefined}
                onClick={onNavigate}
                className={`${styles.navLink()}${active || sectionActive ? ` ${styles.navLinkActive()}` : ''}`}
              >
                {item.label}
              </DocsLink>
            </li>
          )
        })}
      </ul>
      <Divider className="my-space-2" />
      <Text
        Component="p"
        weight="2"
        caps
        className="px-space-2 text-size-caption-2 leading-caption-2 text-section-header"
      >
        {content.catalog.groupsTitle}
      </Text>
      <div className="flex flex-col gap-space-1">
        {content.groups.map((group) => (
          <CatalogGroupNav key={group.id} groupId={group.id} route={route} onNavigate={onNavigate} />
        ))}
      </div>
      <Divider className="my-space-2" />
      <Text
        Component="p"
        weight="2"
        caps
        className="px-space-2 text-size-caption-2 leading-caption-2 text-section-header"
      >
        {content.ui.externalLinksTitle}
      </Text>
      <ul className={styles.navList()}>
        <li>
          <Link
            href={content.storybookUrl}
            target="_blank"
            rel="noreferrer"
            className="text-size-subheadline-2 leading-subheadline-2 font-weight-2"
          >
            {content.links.storybook}
          </Link>
        </li>
        <li>
          <Link
            href={content.playgroundUrl}
            target="_blank"
            rel="noreferrer"
            className="text-size-subheadline-2 leading-subheadline-2 font-weight-2"
          >
            {content.links.playground}
          </Link>
        </li>
      </ul>
      <Text Component="p" className="px-space-2 pt-space-2 text-size-caption-2 leading-caption-2 text-muted-foreground">
        {content.siteName} v{MINIS_VERSION}
      </Text>
    </nav>
  )
}

function themeButtonLabel(scheme: MinisColorScheme): string {
  if (scheme === 'light') return content.ui.themeLight
  if (scheme === 'dark') return content.ui.themeDark
  return content.ui.themeAuto
}

export function SiteLayout({
  route,
  scheme,
  onCycleScheme,
  children,
}: {
  route: string
  scheme: MinisColorScheme
  onCycleScheme: () => void
  children: ReactNode
}) {
  const [menuState, setMenuState] = useState<{ route: string; open: boolean } | null>(null)
  const menuOpen = menuState?.route === route ? menuState.open : false
  const setMenuOpen = (open: boolean) => setMenuState({ route, open })

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuState({ route, open: false })
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, route])

  return (
    <div className={styles.root()}>
      <a href="#main-content" className={styles.skip()}>
        {content.ui.skipToContent}
      </a>
      <header className={styles.header()}>
        <div className={styles.headerInner()}>
          <DocsLink to="/" className={styles.brand()}>
            <span className={styles.brandName()}>{content.siteName}</span>
            <Badge size="sm" className="bg-secondary text-muted-foreground" data-testid="minis-version">
              v{MINIS_VERSION}
            </Badge>
          </DocsLink>
          <Stack direction="row" gap="sm" align="center" className={styles.headerActions()}>
            <Link
              href={content.storybookUrl}
              target="_blank"
              rel="noreferrer"
              className="px-space-2 py-space-1 text-size-subheadline-2 leading-subheadline-2 font-weight-2"
            >
              {content.links.storybook}
            </Link>
            <Link
              href={content.playgroundUrl}
              target="_blank"
              rel="noreferrer"
              className="px-space-2 py-space-1 text-size-subheadline-2 leading-subheadline-2 font-weight-2"
            >
              {content.links.playground}
            </Link>
            <Button
              variant="secondary"
              size="sm"
              onClick={onCycleScheme}
              aria-label={`${content.ui.themeLabel}: ${scheme}`}
            >
              {themeButtonLabel(scheme)}
            </Button>
            <IconButton
              size="sm"
              className="md:hidden"
              aria-expanded={menuOpen}
              aria-controls="docs-sidebar-nav"
              aria-label={menuOpen ? content.ui.closeMenu : content.ui.openMenu}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
            </IconButton>
          </Stack>
        </div>
      </header>
      <div className={styles.body()}>
        <Surface Component="aside" variant="surface" className={`${styles.sidebar()} ${menuOpen ? 'block' : 'hidden'}`}>
          <SidebarNav route={route} onNavigate={() => setMenuOpen(false)} />
        </Surface>
        <main id="main-content" tabIndex={-1} className={styles.main()}>
          {children}
        </main>
      </div>
    </div>
  )
}
