import { Badge, Blockquote, Button, Divider, IconButton, Link, Stack, Surface, Text, tv } from '@macrox-pro/minis'
import type { MinisColorScheme } from '@macrox-pro/minis'
import {
  IconBook2,
  IconCheck,
  IconChevronRight,
  IconMenu2,
  IconMoon,
  IconPlayerPlay,
  IconSun,
  IconSunMoon,
  IconX,
} from '@tabler/icons-react'
import { Fragment, useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { componentPath, componentsInGroup, content } from '../content'
import { useMediaQuery } from '../hooks/use-media-query'
import { DocsLink } from '../router'
import { MINIS_VERSION } from '../version'
import { OnThisPage } from './on-this-page'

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
      'fixed inset-x-0 top-[calc(var(--minis-safe-top,0px)_+_var(--minis-size-control-sm)_+_var(--minis-space-3)_*_2_+_1px_+_var(--minis-space-2))] z-20 grid max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-sm)-var(--minis-space-3)_*_2_-_1px-var(--minis-space-2)-var(--minis-space-4))] w-full min-w-0 grid-rows-[0fr] overflow-hidden px-space-4 opacity-0 transition-[grid-template-rows,opacity] duration-[var(--minis-navigation-panel-duration)] ease-out motion-reduce:transition-none md:sticky md:top-[calc(var(--minis-safe-top,0px)_+_var(--minis-size-control-sm)_+_var(--minis-space-3)_*_2_+_1px_+_var(--minis-space-6))] md:right-auto md:left-auto md:z-auto md:block md:max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-sm)-var(--minis-space-3)_*_2_-_1px-var(--minis-space-6)_*_2)] md:w-64 md:shrink-0 md:px-0 md:opacity-100 md:transition-none',
    sidebarRevealInner: 'max-h-full min-h-0',
    sidebar:
      'max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-sm)-var(--minis-space-3)_*_2_-_1px-var(--minis-space-2)-var(--minis-space-4))] min-h-0 w-full overflow-y-auto overscroll-contain p-space-2 md:max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-sm)-var(--minis-space-3)_*_2_-_1px-var(--minis-space-6)_*_2)]',
    main: 'isolate min-w-0 flex-1',
    navSection: 'flex flex-col gap-space-2',
    navList: 'm-0 flex list-none flex-col gap-space-1 p-0',
    navLink:
      'flex min-h-control-sm items-center rounded-control px-space-2 text-size-subheadline-2 leading-subheadline-2 text-muted-foreground no-underline transition-colors duration-[var(--minis-navigation-color-duration)] hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] hover:text-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
    navHeading: 'px-space-2 text-size-caption-2 leading-caption-2 font-weight-2 text-section-header uppercase',
    group: 'flex flex-col gap-space-1',
    groupSummary:
      'justify-between px-space-2 text-left hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]',
    groupMeta: 'flex shrink-0 items-center gap-space-2',
    groupChevron:
      'size-icon-sm shrink-0 text-muted-foreground transition-transform duration-[var(--minis-navigation-panel-duration)] motion-reduce:transition-none',
    groupCount: 'bg-secondary text-muted-foreground',
    groupPanel:
      'grid transition-[grid-template-rows] duration-[var(--minis-navigation-panel-duration)] ease-out motion-reduce:transition-none',
    groupPanelInner: 'min-h-0 overflow-hidden',
    groupList: 'm-0 ml-space-2 flex list-none flex-col gap-space-1 border-l border-border pl-space-2',
    groupLink:
      'flex min-h-control-sm items-center rounded-control px-space-2 text-size-subheadline-2 leading-subheadline-2 text-muted-foreground no-underline transition-colors duration-[var(--minis-navigation-color-duration)] hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] hover:text-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
    externalLink:
      'min-h-control-sm w-full rounded-control px-space-2 text-size-subheadline-2 leading-subheadline-2 text-muted-foreground no-underline transition-colors duration-[var(--minis-navigation-color-duration)] hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] hover:text-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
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
  const topLevel = components.filter(
    (component) => component.partOf == null || !components.some((parent) => parent.name === component.partOf),
  )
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
            {topLevel.map((component) => {
              const isCurrent = route === componentPath(component.name)
              const linkStyles = layoutVariants({ active: isCurrent, open })
              const parts = components.filter((part) => part.partOf === component.name)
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
                  {parts.length ? (
                    <ul className={groupStyles.groupList()}>
                      {parts.map((part) => {
                        const partCurrent = route === componentPath(part.name)
                        const partStyles = layoutVariants({ active: partCurrent, open })
                        return (
                          <li key={part.name}>
                            <DocsLink
                              to={componentPath(part.name)}
                              aria-current={partCurrent ? 'page' : undefined}
                              onClick={onNavigate}
                              className={partStyles.groupLink()}
                            >
                              {part.name}
                            </DocsLink>
                          </li>
                        )
                      })}
                    </ul>
                  ) : null}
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
    </nav>
  )
}

export function SiteLayout({
  route,
  locationKey,
  scheme,
  onSchemeChange,
  children,
}: {
  route: string
  locationKey: string
  scheme: MinisColorScheme
  onSchemeChange: (scheme: MinisColorScheme) => void
  children: ReactNode
}) {
  const [menuState, setMenuState] = useState<{ route: string; open: boolean } | null>(null)
  const menuOpen = menuState?.route === route ? menuState.open : false
  const [themeOpen, setThemeOpen] = useState(false)
  const [themeFocus, setThemeFocus] = useState<MinisColorScheme>(scheme)
  const themeTriggerId = useId()
  const themeMenuId = `${themeTriggerId}-menu`
  const themeControlRef = useRef<HTMLDivElement>(null)
  const themeMenuRef = useRef<HTMLDivElement>(null)
  const themeTriggerRef = useRef<HTMLButtonElement>(null)
  const isDesktop = useMediaQuery('(min-width: 48rem)', true)
  const sidebarVisible = isDesktop || menuOpen
  const shellStyles = layoutVariants({ menuOpen })
  const sidebarRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)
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

  useEffect(() => {
    if (!themeOpen) return undefined
    themeMenuRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus()
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && themeControlRef.current?.contains(event.target)) return
      setThemeOpen(false)
      if (
        !(event.target instanceof Element) ||
        !event.target.closest(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )
      ) {
        themeTriggerRef.current?.focus({ preventScroll: true })
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [themeOpen])

  const activeThemeLabel =
    scheme === 'dark' ? content.ui.themeDark : scheme === 'light' ? content.ui.themeLight : content.ui.themeAuto
  const themeTriggerIcon =
    scheme === 'dark' ? (
      <IconMoon aria-hidden="true" />
    ) : scheme === 'light' ? (
      <IconSun aria-hidden="true" />
    ) : (
      <IconSunMoon aria-hidden="true" />
    )
  const themeOptions = [
    { value: 'auto' as const, label: content.ui.themeAuto, icon: <IconSunMoon aria-hidden="true" /> },
    { value: 'light' as const, label: content.ui.themeLight, icon: <IconSun aria-hidden="true" /> },
    { value: 'dark' as const, label: content.ui.themeDark, icon: <IconMoon aria-hidden="true" /> },
  ]

  return (
    <div className={styles.root()}>
      <a href="#main-content" className={styles.skip()}>
        {content.ui.skipToContent}
      </a>
      <header className={styles.header()}>
        <div className={styles.headerInner()}>
          <DocsLink to="/" className={styles.brand()}>
            <img
              src={`${import.meta.env.BASE_URL}logo.svg`}
              alt=""
              aria-hidden="true"
              width={24}
              height={24}
              className="size-icon-lg shrink-0"
            />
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
            <div ref={themeControlRef} className="relative">
              <IconButton
                id={themeTriggerId}
                ref={themeTriggerRef}
                size="sm"
                aria-label={`${content.ui.themeLabel}: ${activeThemeLabel}`}
                aria-haspopup="menu"
                aria-expanded={themeOpen}
                aria-controls={themeMenuId}
                onClick={() => {
                  const next = !themeOpen
                  setThemeOpen(next)
                  if (next) setThemeFocus(scheme)
                }}
              >
                {themeTriggerIcon}
              </IconButton>
              <Surface
                id={themeMenuId}
                ref={themeMenuRef}
                role="menu"
                aria-label={content.ui.themeLabel}
                hidden={!themeOpen}
                className="absolute top-full right-0 z-50 mt-space-2 flex min-w-40 flex-col gap-space-1 p-space-1 shadow-overlay"
                onKeyDown={(event) => {
                  const items = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')]
                  const current = items.indexOf(document.activeElement as HTMLButtonElement)
                  if (
                    event.key === 'ArrowDown' ||
                    event.key === 'ArrowUp' ||
                    event.key === 'Home' ||
                    event.key === 'End'
                  ) {
                    event.preventDefault()
                    if (items.length === 0) return
                    const nextIndex =
                      event.key === 'Home'
                        ? 0
                        : event.key === 'End'
                          ? items.length - 1
                          : event.key === 'ArrowDown'
                            ? (current + 1) % items.length
                            : (current - 1 + items.length) % items.length
                    setThemeFocus(themeOptions[nextIndex]!.value)
                    items[nextIndex]?.focus()
                    return
                  }
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    if (current >= 0) items[current]?.click()
                    return
                  }
                  if (event.key === 'Escape') {
                    event.preventDefault()
                    setThemeOpen(false)
                    themeTriggerRef.current?.focus({ preventScroll: true })
                    return
                  }
                  if (event.key === 'Tab') {
                    const focusable = [
                      ...document.querySelectorAll<HTMLElement>(
                        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
                      ),
                    ].filter((element) => {
                      if (themeMenuRef.current?.contains(element)) return false
                      let ancestor: HTMLElement | null = element
                      while (ancestor) {
                        const { display, visibility } = getComputedStyle(ancestor)
                        if (
                          ancestor.hasAttribute('hidden') ||
                          ancestor.hasAttribute('inert') ||
                          ancestor.getAttribute('aria-hidden') === 'true' ||
                          display === 'none' ||
                          visibility === 'hidden' ||
                          visibility === 'collapse'
                        ) {
                          return false
                        }
                        ancestor = ancestor.parentElement
                      }
                      return true
                    })
                    const triggerIndex = focusable.indexOf(themeTriggerRef.current!)
                    focusable[triggerIndex + (event.shiftKey ? -1 : 1)]?.focus()
                    event.preventDefault()
                    setThemeOpen(false)
                  }
                }}
              >
                {themeOptions.map((option, index) => {
                  const selected = option.value === scheme
                  return (
                    <Fragment key={option.value}>
                      <Button
                        role="menuitemradio"
                        aria-checked={selected}
                        tabIndex={themeFocus === option.value ? 0 : -1}
                        variant={selected ? 'secondary' : 'ghost'}
                        size="sm"
                        stretched
                        before={option.icon}
                        after={selected ? <IconCheck aria-hidden="true" /> : undefined}
                        className="justify-start"
                        onClick={() => {
                          onSchemeChange(option.value)
                          setThemeOpen(false)
                          themeTriggerRef.current?.focus({ preventScroll: true })
                        }}
                      >
                        {option.label}
                      </Button>
                      {index === 0 ? <Divider decorative={false} /> : null}
                    </Fragment>
                  )
                })}
              </Surface>
            </div>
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
      <div className="mx-auto mt-space-3 w-full max-w-7xl px-space-4 md:mt-space-4">
        <Blockquote role="note" data-slot="development-notice">
          {content.ui.developmentNotice}
        </Blockquote>
      </div>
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
              data-testid="docs-sidebar-panel"
              className={`${styles.sidebar()} shadow-elevated md:shadow-none`}
            >
              <SidebarNav route={route} onNavigate={closeMenu} />
            </Surface>
          </div>
        </div>
        <main ref={mainRef} id="main-content" tabIndex={-1} className={styles.main()}>
          {children}
        </main>
        <OnThisPage mainRef={mainRef} route={route} locationKey={locationKey} />
      </div>
    </div>
  )
}
