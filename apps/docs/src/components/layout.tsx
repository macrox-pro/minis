import { tv } from '@macrox-pro/minis'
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
    brand: 'flex min-w-0 items-center gap-space-2 text-foreground no-underline',
    brandName: 'text-size-subheadline-1 leading-subheadline-1 font-weight-2',
    version:
      'rounded-full border border-border bg-secondary px-space-2 py-0.5 text-size-caption-2 leading-caption-2 font-weight-2 text-muted-foreground',
    headerActions: 'ml-auto flex flex-wrap items-center gap-space-2',
    headerLink:
      'rounded-control px-space-2 py-1 text-size-subheadline-2 leading-subheadline-2 font-weight-2 text-link no-underline hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring',
    themeButton:
      'cursor-pointer rounded-control border border-border bg-surface px-space-2 py-1 text-size-caption-1 leading-caption-1 font-weight-2 text-foreground focus-visible:ring-2 focus-visible:ring-ring',
    menuButton:
      'cursor-pointer rounded-control border border-border bg-surface px-space-2 py-1 text-size-subheadline-2 leading-subheadline-2 font-weight-2 text-foreground focus-visible:ring-2 focus-visible:ring-ring md:hidden',
    body: 'mx-auto flex max-w-7xl flex-col gap-space-6 px-space-4 py-space-6 md:flex-row md:items-start',
    sidebar:
      'w-full shrink-0 rounded-surface border border-border bg-surface p-space-4 md:sticky md:top-24 md:block md:max-h-[calc(100dvh-7rem)] md:w-64 md:overflow-y-auto',
    main: 'min-w-0 flex-1',
    navSection: 'flex flex-col gap-space-2',
    navHeading:
      'px-space-2 text-size-caption-2 leading-caption-2 font-weight-2 tracking-wide text-section-header uppercase',
    navList: 'm-0 flex list-none flex-col gap-0.5 p-0',
    navLink:
      'flex items-center rounded-control px-space-2 py-1.5 text-size-subheadline-2 leading-subheadline-2 text-foreground no-underline hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring',
    navLinkActive: 'bg-secondary font-weight-2 text-foreground',
    group: 'rounded-control',
    groupSummary:
      'flex cursor-pointer list-none items-center justify-between gap-space-2 rounded-control px-space-2 py-1.5 text-size-subheadline-2 leading-subheadline-2 font-weight-2 text-foreground hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring',
    groupCount: 'text-size-caption-2 leading-caption-2 font-weight-3 text-muted-foreground',
    groupList: 'm-0 mt-0.5 flex list-none flex-col gap-0.5 border-l border-border pl-space-2',
    groupLink:
      'block rounded-control px-space-2 py-1 text-size-caption-1 leading-caption-1 text-muted-foreground no-underline hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
    groupLinkActive: 'bg-secondary font-weight-2 text-foreground',
    externalLink:
      'text-size-subheadline-2 leading-subheadline-2 font-weight-2 text-link no-underline hover:underline focus-visible:ring-2 focus-visible:ring-ring',
    divider: 'my-space-2 h-px w-full bg-border',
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
        <span className={styles.groupCount()}>{components.length}</span>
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
      <div className={styles.divider()} />
      <p className={styles.navHeading()}>{content.catalog.groupsTitle}</p>
      <div className="flex flex-col gap-0.5">
        {content.groups.map((group) => (
          <CatalogGroupNav key={group.id} groupId={group.id} route={route} onNavigate={onNavigate} />
        ))}
      </div>
      <div className={styles.divider()} />
      <p className={styles.navHeading()}>{content.ui.externalLinksTitle}</p>
      <ul className={styles.navList()}>
        <li>
          <a href={content.storybookUrl} target="_blank" rel="noreferrer" className={styles.externalLink()}>
            {content.links.storybook}
          </a>
        </li>
        <li>
          <a href={content.playgroundUrl} target="_blank" rel="noreferrer" className={styles.externalLink()}>
            {content.links.playground}
          </a>
        </li>
      </ul>
      <p className="m-0 px-space-2 pt-space-2 text-size-caption-2 leading-caption-2 text-muted-foreground">
        {content.siteName} v{MINIS_VERSION}
      </p>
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
            <span className={styles.version()} data-testid="minis-version">
              v{MINIS_VERSION}
            </span>
          </DocsLink>
          <div className={styles.headerActions()}>
            <a href={content.storybookUrl} target="_blank" rel="noreferrer" className={styles.headerLink()}>
              {content.links.storybook}
            </a>
            <a href={content.playgroundUrl} target="_blank" rel="noreferrer" className={styles.headerLink()}>
              {content.links.playground}
            </a>
            <button
              type="button"
              className={styles.themeButton()}
              onClick={onCycleScheme}
              aria-label={`${content.ui.themeLabel}: ${scheme}`}
            >
              {themeButtonLabel(scheme)}
            </button>
            <button
              type="button"
              className={styles.menuButton()}
              aria-expanded={menuOpen}
              aria-controls="docs-sidebar-nav"
              aria-label={menuOpen ? content.ui.closeMenu : content.ui.openMenu}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
            </button>
          </div>
        </div>
      </header>
      <div className={styles.body()}>
        <aside className={`${styles.sidebar()} ${menuOpen ? 'block' : 'hidden'}`}>
          <SidebarNav route={route} onNavigate={() => setMenuOpen(false)} />
        </aside>
        <main id="main-content" tabIndex={-1} className={styles.main()}>
          {children}
        </main>
      </div>
    </div>
  )
}
