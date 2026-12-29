import { Badge, Button, Divider, IconButton, Link, Stack, Surface, Text, tv } from '@macrox-pro/minis'
import type { MinisColorScheme } from '@macrox-pro/minis'
import {
  IconBook2,
  IconChevronRight,
  IconMenu2,
  IconMoon,
  IconPlayerPlay,
  IconSun,
  IconSunMoon,
  IconX,
} from '@tabler/icons-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { componentPath, componentsInGroup, content } from '../content'
import { useMediaQuery } from '../hooks/use-media-query'
import { DocsLink } from '../router'
import { MINIS_VERSION } from '../version'

const layoutVariants = tv({
  slots: {
    root: 'min-h-dvh bg-background text-foreground',
    skip: 'sr-only focus:not-sr-only focus:absolute focus:top-space-2 focus:left-space-2 focus:z-50 focus:rounded-control focus:bg-primary focus:px-space-3 focus:py-space-2 focus:text-primary-foreground',
    header: 'sticky top-0 z-30 border-b border-border bg-header pt-safe-top',
    headerInner: 'mx-auto flex max-w-7xl flex-wrap items-center gap-x-space-4 gap-y-space-2 px-space-4 py-space-3',
    brand:
      'flex min-w-0 items-center gap-space-2 rounded-control text-foreground no-underline hover:no-underline focus-visible:ring-2 focus-visible:ring-ring',
    brandName: 'text-size-subheadline-1 leading-subheadline-1 font-weight-2',
    headerActions: 'ml-auto flex-wrap',
    headerLink:
      'min-h-control-sm rounded-control px-space-2 text-size-subheadline-2 leading-subheadline-2 font-weight-2 no-underline hover:bg-secondary hover:no-underline focus-visible:ring-2 focus-visible:ring-ring',
    headerLinkSlot: 'hidden sm:inline-flex',
    body: 'mx-auto flex max-w-7xl flex-col px-space-4 py-space-6 md:flex-row md:items-start md:gap-space-6',
    sidebarShell:
      'fixed inset-x-0 top-[calc(var(--minis-safe-top,0px)_+_var(--minis-size-control-sm)_+_var(--minis-space-3)_*_2_+_1px_+_var(--minis-space-2))] z-20 grid max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-sm)-var(--minis-space-3)_*_2_-_1px-var(--minis-space-2)-var(--minis-space-4))] w-full min-w-0 grid-rows-[0fr] overflow-hidden px-space-4 opacity-0 transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none md:sticky md:top-[calc(var(--minis-safe-top,0px)_+_var(--minis-size-control-sm)_+_var(--minis-space-3)_*_2_+_1px_+_var(--minis-space-6))] md:right-auto md:left-auto md:z-auto md:block md:max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-sm)-var(--minis-space-3)_*_2_-_1px-var(--minis-space-6)_*_2)] md:w-64 md:shrink-0 md:overflow-y-auto md:px-0 md:opacity-100 md:transition-none',
    sidebarRevealInner: 'min-h-0 overflow-y-auto overscroll-contain md:overflow-visible',
    sidebar: 'w-full p-space-2',
    main: 'min-w-0 flex-1',
    navSection: 'flex flex-col gap-space-2',
    navList: 'm-0 flex list-none flex-col gap-space-1 p-0',
    navLink:
      'flex min-h-control-sm items-center rounded-control px-space-2 text-size-subheadline-2 leading-subheadline-2 text-muted-foreground no-underline transition-colors duration-150 hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] hover:text-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
    navHeading: 'px-space-2 text-size-caption-2 leading-caption-2 font-weight-2 text-section-header uppercase',
    group: 'flex flex-col gap-space-1',
    groupSummary:
      'justify-between px-space-2 text-left hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]',
    groupMeta: 'flex shrink-0 items-center gap-space-2',
    groupChevron:
      'size-icon-sm shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none',
    groupCount: 'bg-secondary text-muted-foreground',
    groupPanel: 'grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none',
    groupPanelInner: 'min-h-0 overflow-hidden',
    groupList: 'm-0 ml-space-2 flex list-none flex-col gap-space-1 border-l border-border pl-space-2',
    groupLink:
      'flex min-h-control-sm items-center rounded-control px-space-2 text-size-subheadline-2 leading-subheadline-2 text-muted-foreground no-underline transition-colors duration-150 hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] hover:text-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
    externalLink:
      'min-h-control-sm w-full rounded-control px-space-2 text-size-subheadline-2 leading-subheadline-2 text-muted-foreground no-underline transition-colors duration-150 hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] hover:text-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
    version: 'px-space-2 pt-space-2 text-size-caption-2 leading-caption-2 text-muted-foreground',
    menuButton: 'md:hidden',
  },
  variants: {
    active: {
      true: {
        navLink: 'bg-primary/10 font-weight-2 text-foreground',
        groupLink: 'bg-primary/10 font-weight-2 text-foreground',
      },
      false: {},
    },
    open: {
      true: {
        group: 'pb-space-2',
        groupChevron: 'rotate-90',
        groupPanel: 'grid-rows-[1fr]',
      },
      false: {
        groupPanel: 'grid-rows-[0fr]',
      },
    },
    menuOpen: {
      true: {
        sidebarShell: 'grid-rows-[1fr] opacity-100',
      },
      false: {
        sidebarShell: 'grid-rows-[0fr] opacity-0',
      },
    },
  },
  defaultVariants: { active: false, open: false, menuOpen: false },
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
  const panelId = useId()
  const groupStyles = layoutVariants({ open })

  if (!group) return null

  return (
    <div className={groupStyles.group()}>
      <Button
        variant="ghost"
        size="sm"
        stretched
        hover="none"
        className={groupStyles.groupSummary()}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setToggled({ route, open: !open })}
        after={
          <span className={groupStyles.groupMeta()}>
            <Badge size="sm" className={groupStyles.groupCount()}>
              {components.length}
            </Badge>
            <IconChevronRight aria-hidden="true" className={groupStyles.groupChevron()} />
          </span>
        }
      >
        <span className="min-w-0 truncate">{group.title}</span>
      </Button>
      <div
        id={panelId}
        className={groupStyles.groupPanel()}
        data-state={open ? 'open' : 'closed'}
        aria-hidden={open ? undefined : true}
        inert={open ? undefined : true}
      >
        <div className={groupStyles.groupPanelInner()}>
          <ul className={groupStyles.groupList()}>
            {components.map((component) => {
              const isCurrent = route === componentPath(component.name)
              const linkStyles = layoutVariants({ active: isCurrent, open })
              return (
                <li key={component.name}>
                  <DocsLink
                    to={componentPath(component.name)}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={onNavigate}
                    className={linkStyles.groupLink()}
                  >
                    {component.name}
                  </DocsLink>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}

export function SidebarNav({ route, onNavigate }: SidebarNavProps) {
  return (
    <nav id="docs-sidebar-nav" aria-label={content.ui.navigationLabel} className={styles.navSection()}>
      <ul className={styles.navList()}>
        {content.primaryNav.map((item) => {
          const active = route === item.path
          const sectionActive = item.id === 'catalog' && route.startsWith('/components/')
          const linkStyles = layoutVariants({ active: active || sectionActive })
          return (
            <li key={item.id}>
              <DocsLink
                to={item.path}
                aria-current={active ? 'page' : undefined}
                onClick={onNavigate}
                className={linkStyles.navLink()}
              >
                {item.label}
              </DocsLink>
            </li>
          )
        })}
      </ul>
      <Divider />
      <Text Component="p" className={styles.navHeading()}>
        {content.catalog.groupsTitle}
      </Text>
      <div className="flex flex-col gap-space-1">
        {content.groups.map((group) => (
          <CatalogGroupNav key={group.id} groupId={group.id} route={route} onNavigate={onNavigate} />
        ))}
      </div>
      <Divider />
      <Text Component="p" className={styles.navHeading()}>
        {content.ui.externalLinksTitle}
      </Text>
      <ul className={styles.navList()}>
        <li>
          <Link
            href={content.storybookUrl}
            target="_blank"
            rel="noreferrer"
            before={<IconBook2 aria-hidden="true" />}
            className={styles.externalLink()}
          >
            {content.links.storybook}
          </Link>
        </li>
        <li>
          <Link
            href={content.playgroundUrl}
            target="_blank"
            rel="noreferrer"
            before={<IconPlayerPlay aria-hidden="true" />}
            className={styles.externalLink()}
          >
            {content.links.playground}
          </Link>
        </li>
      </ul>
      <Text Component="p" className={styles.version()}>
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

function themeButtonIcon(scheme: MinisColorScheme) {
  if (scheme === 'light') return <IconSun aria-hidden="true" />
  if (scheme === 'dark') return <IconMoon aria-hidden="true" />
  return <IconSunMoon aria-hidden="true" />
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
  const isDesktop = useMediaQuery('(min-width: 48rem)', true)
  const sidebarVisible = isDesktop || menuOpen
  const shellStyles = layoutVariants({ menuOpen })
  const sidebarRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const focusInsideSidebarRef = useRef(false)
  const pendingFocusRestoreRef = useRef(false)
  const sidebarWasVisibleRef = useRef(sidebarVisible)

  const setMenuOpen = (open: boolean) => setMenuState({ route, open })
  const markFocusRestore = () => {
    if (!isDesktop && sidebarRef.current?.contains(document.activeElement)) {
      pendingFocusRestoreRef.current = true
    }
  }
  const closeMenu = () => {
    markFocusRestore()
    setMenuOpen(false)
  }

  useEffect(() => {
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null
      if (sidebarRef.current?.contains(target)) {
        focusInsideSidebarRef.current = true
      } else if (target instanceof HTMLElement && target !== document.body && target !== document.documentElement) {
        focusInsideSidebarRef.current = false
      }
    }
    document.addEventListener('focusin', onFocusIn)
    return () => document.removeEventListener('focusin', onFocusIn)
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (!isDesktop && sidebarRef.current?.contains(document.activeElement)) {
          pendingFocusRestoreRef.current = true
        }
        setMenuState({ route, open: false })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isDesktop, menuOpen, route])

  useEffect(() => {
    const wasVisible = sidebarWasVisibleRef.current
    sidebarWasVisibleRef.current = sidebarVisible
    if (!wasVisible || sidebarVisible) return
    const shouldRestoreFocus = pendingFocusRestoreRef.current || focusInsideSidebarRef.current
    pendingFocusRestoreRef.current = false
    focusInsideSidebarRef.current = false
    if (shouldRestoreFocus) menuButtonRef.current?.focus()
  }, [sidebarVisible])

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
            <span className={styles.headerLinkSlot()}>
              <Link
                href={content.storybookUrl}
                target="_blank"
                rel="noreferrer"
                before={<IconBook2 aria-hidden="true" />}
                className={styles.headerLink()}
              >
                {content.links.storybook}
              </Link>
            </span>
            <span className={styles.headerLinkSlot()}>
              <Link
                href={content.playgroundUrl}
                target="_blank"
                rel="noreferrer"
                before={<IconPlayerPlay aria-hidden="true" />}
                className={styles.headerLink()}
              >
                {content.links.playground}
              </Link>
            </span>
            <Button
              variant="secondary"
              size="sm"
              before={themeButtonIcon(scheme)}
              onClick={onCycleScheme}
              aria-label={`${content.ui.themeLabel}: ${scheme}`}
            >
              {themeButtonLabel(scheme)}
            </Button>
            <IconButton
              ref={menuButtonRef}
              size="sm"
              className={styles.menuButton()}
              aria-expanded={menuOpen}
              aria-controls="docs-sidebar-nav"
              aria-label={menuOpen ? content.ui.closeMenu : content.ui.openMenu}
              onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
            >
              {menuOpen ? <IconX aria-hidden="true" /> : <IconMenu2 aria-hidden="true" />}
            </IconButton>
          </Stack>
        </div>
      </header>
      <div className={shellStyles.body()}>
        <div
          ref={sidebarRef}
          className={shellStyles.sidebarShell()}
          data-testid="docs-sidebar-shell"
          aria-hidden={sidebarVisible ? undefined : true}
          inert={sidebarVisible ? undefined : true}
        >
          <div className={styles.sidebarRevealInner()}>
            <Surface
              Component="aside"
              variant="surface"
              className={`${styles.sidebar()} shadow-elevated md:shadow-none`}
            >
              <SidebarNav route={route} onNavigate={closeMenu} />
            </Surface>
          </div>
        </div>
        <main id="main-content" tabIndex={-1} className={styles.main()}>
          {children}
        </main>
      </div>
    </div>
  )
}
