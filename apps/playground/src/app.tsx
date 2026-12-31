import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  useCanGoBack,
  useNavigate,
  useRouter,
  useRouterState,
} from '@tanstack/react-router'
import {
  ControlSlot,
  useBridgeState,
  useColorScheme,
  useControl,
  useFullscreen,
  useSafeArea,
  useThemeColors,
  useViewport,
} from '@unibridge/react'
import type { Insets } from '@unibridge/core'
import {
  Badge,
  Button,
  Code,
  Field,
  IconButton,
  Input,
  LargeTitle,
  Link,
  NavBar,
  Section,
  SegmentedControl,
  Select,
  Stack,
  Subheadline,
  Surface,
  Tag,
  Text,
  Title,
  tv,
  useMinisTheme,
} from '@macrox-pro/minis'
import type { MinisColorScheme } from '@macrox-pro/minis'
import {
  createMinisHistory,
  createMinisViewTransition,
  TanStackBackButtonBridge,
} from '@macrox-pro/minis/router-tanstack'
import {
  IconAdjustments,
  IconArrowLeft,
  IconBrandOkRu,
  IconBrandTelegram,
  IconBrandVk,
  IconArrowRight,
  IconColorSwatch,
  IconDeviceMobile,
  IconHome,
  IconInfoCircle,
  IconLayoutGrid,
  IconMoon,
  IconPalette,
  IconRefresh,
  IconServer,
  IconSun,
  IconSunMoon,
  IconX,
} from '@tabler/icons-react'
import { useEffect, useRef, useState } from 'react'
import type { ComponentProps, CSSProperties, ReactNode } from 'react'

import { useMediaQuery } from './hooks/use-media-query'
import { CapabilitiesLab } from './capabilities-lab'
import { OverlayLab } from './overlay-lab'
import { routeHref } from './routes'
import { HOST_PREVIEW_OPTIONS, PLAYGROUND_PRESETS, PlaygroundThemeProvider, usePlaygroundTheme } from './theme'
import type { PlaygroundHostMode } from './theme'

const playgroundVariants = tv({
  slots: {
    sidebarSection: 'gap-space-3 p-space-3',
    body: 'mx-auto flex w-full max-w-6xl flex-col px-space-4 py-space-4 lg:flex-row lg:items-start lg:gap-space-6',
    sidebarShell:
      'fixed inset-x-0 top-[calc(var(--minis-safe-top,0px)_+_var(--minis-size-control-lg)_+_1px_+_var(--minis-space-2))] z-20 grid max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-lg)-1px-var(--minis-space-2)-var(--minis-space-4))] w-full min-w-0 grid-rows-[0fr] overflow-hidden px-space-4 opacity-0 transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none lg:sticky lg:top-[calc(var(--minis-safe-top,0px)_+_var(--minis-size-control-lg)_+_1px_+_var(--minis-space-4))] lg:right-auto lg:left-auto lg:z-auto lg:block lg:max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-lg)-1px-var(--minis-space-4)-var(--minis-space-4))] lg:w-80 lg:shrink-0 lg:px-0 lg:opacity-100 lg:transition-none',
    sidebarRevealInner: 'max-h-full min-h-0',
    sidebarAside:
      'flex max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-lg)-1px-var(--minis-space-2)-var(--minis-space-4))] min-h-0 w-full flex-col gap-space-3 overflow-y-auto overscroll-contain p-space-2 lg:max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-lg)-1px-var(--minis-space-4)-var(--minis-space-4))] lg:bg-transparent lg:p-0 lg:shadow-none',
    controlsButton: 'lg:hidden',
    navList: 'flex flex-col gap-space-1',
    page: 'flex flex-col gap-space-4',
    pageHeader: 'flex flex-col gap-space-2',
    hero: 'flex flex-col gap-space-3 p-space-4',
  },
  variants: {
    controlsOpen: {
      true: { sidebarShell: 'grid-rows-[1fr] opacity-100' },
      false: { sidebarShell: 'grid-rows-[0fr] opacity-0' },
    },
  },
  defaultVariants: { controlsOpen: false },
})

const styles = playgroundVariants()

const navLinkVariants = tv({
  base: 'min-h-control-sm w-full rounded-control px-space-2 text-size-subheadline-2 leading-subheadline-2 no-underline transition-colors duration-150 hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] hover:no-underline focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
  variants: {
    active: {
      true: 'bg-primary/10 font-weight-2 text-foreground',
      false: 'text-muted-foreground hover:text-foreground',
    },
  },
  defaultVariants: { active: false },
})

const navItems = [
  { to: '/', label: 'Home', icon: <IconHome aria-hidden="true" /> },
  { to: '/showcase', label: 'Showcase', icon: <IconLayoutGrid aria-hidden="true" /> },
  { to: '/details', label: 'Details', icon: <IconInfoCircle aria-hidden="true" /> },
] as const

const pageTitles: Record<string, string> = {
  '/': 'MINIS PLAYGROUND',
  '/showcase': 'Component showcase — MINIS PLAYGROUND',
  '/details': 'Details — MINIS PLAYGROUND',
}

type RouteLinkProps = Omit<ComponentProps<typeof Link>, 'href' | 'children'> & {
  to: string
  children: ReactNode
}

function RouteLink({ to, onClick, children, ...props }: RouteLinkProps) {
  const navigate = useNavigate()
  return (
    <Link
      href={routeHref(to)}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return
        if (props.target && props.target !== '_self') return
        event.preventDefault()
        void navigate({ to })
      }}
      {...props}
    >
      {children}
    </Link>
  )
}

function formatInsets(insets: Insets): string {
  return `top ${insets.top}px · right ${insets.right}px · bottom ${insets.bottom}px · left ${insets.left}px`
}

function RouteNav({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <Section header="Pages" className={styles.sidebarSection()}>
      <nav aria-label="Playground pages" className={styles.navList()}>
        {navItems.map((item) => {
          const active = pathname === item.to
          return (
            <RouteLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              before={item.icon}
              className={navLinkVariants({ active })}
            >
              {item.label}
            </RouteLink>
          )
        })}
      </nav>
    </Section>
  )
}

function schemeIcon(scheme: MinisColorScheme) {
  if (scheme === 'light') return <IconSun aria-hidden="true" />
  if (scheme === 'dark') return <IconMoon aria-hidden="true" />
  return <IconSunMoon aria-hidden="true" />
}

function ThemeControls() {
  const minisTheme = useMinisTheme()
  const { scheme, setScheme, presetKey, selectPreset, preset, selectCustomAccent, resetCustomAccent, accentValue } =
    usePlaygroundTheme()

  return (
    <Section header="Theme controls" className={styles.sidebarSection()} data-testid="theme-controls">
      <Stack gap="md">
        <Field label="Color scheme" description="Auto follows host or system preference.">
          <SegmentedControl
            name="color-scheme"
            value={scheme}
            onValueChange={(value) => setScheme(value as MinisColorScheme)}
            items={[
              { value: 'auto', label: 'Auto', icon: <IconSunMoon aria-hidden="true" /> },
              { value: 'light', label: 'Light', icon: <IconSun aria-hidden="true" /> },
              { value: 'dark', label: 'Dark', icon: <IconMoon aria-hidden="true" /> },
            ]}
          />
        </Field>
        <Field label="Theme preset" description={preset.description}>
          <Select
            size="sm"
            name="theme-preset"
            placeholder="Choose a preset"
            before={<IconColorSwatch aria-hidden="true" />}
            after={<IconPalette aria-hidden="true" />}
            searchable
            options={PLAYGROUND_PRESETS.map((item) => ({
              value: item.key,
              label: item.label,
              description: item.description,
              icon:
                item.key === 'host' ? (
                  <IconServer aria-hidden="true" />
                ) : item.key === 'custom' ? (
                  <IconPalette aria-hidden="true" />
                ) : (
                  <IconColorSwatch aria-hidden="true" />
                ),
            }))}
            value={presetKey}
            onValueChange={(next) => {
              if (next != null) selectPreset(next)
            }}
          />
        </Field>
        <Field label="Accent color" description="Custom accent overrides primary, accent, link and ring.">
          <Input
            type="color"
            size="sm"
            value={accentValue}
            onChange={(event) => selectCustomAccent(event.target.value)}
            className="w-control-sm cursor-pointer p-space-1"
          />
        </Field>
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            before={<IconRefresh aria-hidden="true" />}
            onClick={resetCustomAccent}
            disabled={presetKey !== 'custom'}
          >
            Reset accent
          </Button>
          <Tag size="sm" before={<IconPalette aria-hidden="true" />} data-testid="accent-value">
            {accentValue}
          </Tag>
        </Stack>
        <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground" data-testid="theme-summary">
          Mode {minisTheme.mode} · resolved {minisTheme.colorScheme} · accent {accentValue}
        </Text>
      </Stack>
    </Section>
  )
}

function BridgePanel() {
  const bridgeState = useBridgeState()
  const safeArea = useSafeArea()
  const viewport = useViewport()
  const fullscreen = useFullscreen()
  const hostScheme = useColorScheme()
  const hostColors = useThemeColors()
  const backControl = useControl('backButton')
  const mainControl = useControl('mainButton')
  const secondaryControl = useControl('secondaryButton')
  const dialogControl = useControl('dialog')
  const { hostMode, selectHost } = usePlaygroundTheme()
  const hostOption = HOST_PREVIEW_OPTIONS.find((option) => option.value === hostMode) ?? HOST_PREVIEW_OPTIONS[0]!
  const launch = bridgeState.launch
  const ready = bridgeState.status === 'ready'
  const previewMode = hostMode === 'auto' ? 'real host / browser detection' : `mock preview — ${hostOption.label}`
  const adapterSource = !ready
    ? 'pending'
    : bridgeState.platform === 'browser'
      ? 'browser-fallback'
      : hostMode !== 'auto'
        ? 'mock preview'
        : 'native host'
  const fullscreenState = fullscreen ? (fullscreen.fullscreen ? 'on' : 'off') : ready ? 'unavailable' : 'pending'

  return (
    <Section header="Bridge state" className={styles.sidebarSection()} data-testid="bridge-state">
      <Stack gap="sm">
        <Stack gap="sm">
          <Field label="Host preview" description={hostOption.description}>
            <Select
              size="sm"
              name="host-preview"
              placeholder="Choose a preview"
              before={<IconServer aria-hidden="true" />}
              after={<IconDeviceMobile aria-hidden="true" />}
              options={HOST_PREVIEW_OPTIONS.map((option) => ({
                value: option.value,
                label: option.label,
                description: option.description,
                icon:
                  option.value === 'telegram' ? (
                    <IconBrandTelegram aria-hidden="true" />
                  ) : option.value === 'vk' ? (
                    <IconBrandVk aria-hidden="true" />
                  ) : option.value === 'ok' ? (
                    <IconBrandOkRu aria-hidden="true" />
                  ) : option.value === 'browser' ? (
                    <IconDeviceMobile aria-hidden="true" />
                  ) : (
                    <IconServer aria-hidden="true" />
                  ),
              }))}
              value={hostMode}
              onValueChange={(next) => {
                if (next != null) selectHost(next as PlaygroundHostMode)
              }}
            />
          </Field>
          <Tag size="sm" before={<IconDeviceMobile aria-hidden="true" />} data-testid="host-mode">
            {hostMode === 'auto' ? 'real host / browser' : `mock preview: ${hostMode}`}
          </Tag>
          <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground" data-testid="preview-mode">
            Preview mode: {previewMode}
          </Text>
          <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground" data-testid="adapter-source">
            Runtime adapter source: {adapterSource}
          </Text>
        </Stack>
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Tag size="sm" data-testid="bridge-platform">
            {bridgeState.platform ?? 'unknown'}
          </Tag>
          <Tag size="sm" data-testid="bridge-status">
            {bridgeState.status}
          </Tag>
          <Tag size="sm" data-testid="safe-area-source">
            {safeArea.source}
          </Tag>
        </Stack>
        <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground" data-testid="bridge-launch">
          {launch
            ? `${launch.platform} · ${launch.os}${launch.locale ? ` · ${launch.locale}` : ''}${launch.startParam ? ` · start ${launch.startParam}` : ''}`
            : 'Launch data pending'}
        </Text>
        {bridgeState.error ? (
          <Text className="text-size-caption-1 leading-caption-1 text-destructive">{bridgeState.error.message}</Text>
        ) : null}
        <Text className="text-size-caption-1 leading-caption-1" data-testid="safe-area-total">
          Safe area: {formatInsets(safeArea.total)}
        </Text>
        <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground" data-testid="safe-area-detail">
          Device {formatInsets(safeArea.device)} · Content {formatInsets(safeArea.content)}
        </Text>
        <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground" data-testid="host-theme">
          Host scheme {hostScheme ?? 'unknown'} · host palette {hostColors ? 'published' : 'absent'}
        </Text>
        {viewport ? (
          <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground" data-testid="viewport">
            Viewport {viewport.width}×{viewport.height}
          </Text>
        ) : null}
        <Text
          className="text-size-caption-1 leading-caption-1 text-muted-foreground"
          data-testid="fullscreen"
          data-state={fullscreenState}
        >
          {fullscreen
            ? `Fullscreen ${fullscreen.fullscreen ? 'on' : 'off'} · scope ${fullscreen.scope} (read-only)`
            : fullscreenState === 'pending'
              ? 'Fullscreen pending · waiting for a host snapshot (read-only)'
              : 'Fullscreen unknown · this host exposes no snapshot (read-only)'}
        </Text>
        <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground" data-testid="controls-state">
          Controls: back {backControl.mode}
          {backControl.visible ? ' visible' : ''} · main {mainControl.mode}
          {mainControl.visible ? ' visible' : ''} · secondary {secondaryControl.mode}
          {secondaryControl.visible ? ' visible' : ''} · dialog {dialogControl.mode}
          {dialogControl.current ? ' active' : ''}
        </Text>
      </Stack>
    </Section>
  )
}

function SafeAreaPreview() {
  const safeArea = useSafeArea()
  const insetStyle: CSSProperties = {
    paddingTop: safeArea.total.top,
    paddingRight: safeArea.total.right,
    paddingBottom: safeArea.total.bottom,
    paddingLeft: safeArea.total.left,
  }
  return (
    <Section header="Safe-area preview">
      <Stack gap="sm">
        <Surface
          variant="subtle"
          className="rounded-control border border-dashed border-border p-space-1"
          style={insetStyle}
          data-testid="safe-area-preview"
        >
          <Surface variant="surface" className="p-space-3">
            <Text>
              This inner surface is padded by the live total safe-area insets: {formatInsets(safeArea.total)}.
            </Text>
          </Surface>
        </Surface>
        <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground">
          Source: {safeArea.source}. Safe-area utilities read host values and fall back to CSS environment insets.
        </Text>
      </Stack>
    </Section>
  )
}

function SchemeTag() {
  const minisTheme = useMinisTheme()
  return (
    <Tag
      size="sm"
      before={schemeIcon(minisTheme.colorScheme)}
      className="hidden sm:inline-flex"
      data-testid="resolved-scheme"
    >
      {minisTheme.mode} · {minisTheme.colorScheme}
    </Tag>
  )
}

function HomePage() {
  const navigate = useNavigate()
  return (
    <Stack gap="lg">
      <Surface variant="elevated" className={styles.hero()}>
        <LargeTitle>MINIS PLAYGROUND</LargeTitle>
        <Text className="text-muted-foreground">
          A living Mini App test harness for @macrox-pro/minis. Open it inside Telegram, VK or MAX, or run it as a
          standalone PWA browser fallback to verify components, host controls and device features.
        </Text>
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Button before={<IconLayoutGrid aria-hidden="true" />} onClick={() => navigate({ to: '/showcase' })}>
            Open component showcase
          </Button>
          <Button
            variant="secondary"
            before={<IconArrowRight aria-hidden="true" />}
            onClick={() => navigate({ to: '/details' })}
          >
            Push details route
          </Button>
        </Stack>
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Tag size="sm" before={<IconServer aria-hidden="true" />}>
            Unibridge provider
          </Tag>
          <Tag size="sm" before={<IconLayoutGrid aria-hidden="true" />}>
            TanStack router + view transitions
          </Tag>
          <Tag size="sm" before={<IconDeviceMobile aria-hidden="true" />}>
            PWA
          </Tag>
        </Stack>
      </Surface>

      <Section header="Host integration">
        <Stack gap="sm">
          <Text>
            The playground mounts the provider from <Code>@macrox-pro/minis/unibridge</Code>, so host scheme, theme
            colors, safe-area CSS variables and the host back-button binder attach automatically. The browser PWA
            fallback renders app-owned fallback controls through ControlSlot.
          </Text>
          <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground">
            Choose a mock host preview in the sidebar to exercise native features and controls without leaving the
            browser.
          </Text>
          <Stack direction="row" gap="sm" align="center" className="flex-wrap">
            <Button
              variant="secondary"
              size="sm"
              before={<IconArrowRight aria-hidden="true" />}
              onClick={() => navigate({ to: '/details' })}
            >
              Try host back on Details
            </Button>
            <Button
              variant="outline"
              size="sm"
              before={<IconLayoutGrid aria-hidden="true" />}
              onClick={() => navigate({ to: '/showcase' })}
            >
              Browse the showcase
            </Button>
          </Stack>
        </Stack>
      </Section>

      <CapabilitiesLab />

      <SafeAreaPreview />

      <Section header="Overlay and host-back lab">
        <Stack gap="sm">
          <Text>
            Open a Modal, Sheet, ActionSheet or Popover. On a host device the hardware Back button dismisses the open
            overlay first through the LIFO host-back stack, then the router bridge pops the route. In the browser
            fallback, Escape, the backdrop and the overlay actions dismiss overlays, and the fallback Back control
            appears in the top bar when route history can go back.
          </Text>
          <OverlayLab />
        </Stack>
      </Section>
    </Stack>
  )
}

function DetailsPage() {
  const router = useRouter()
  const canGoBack = useCanGoBack()
  const navigate = useNavigate()
  return (
    <Stack gap="lg">
      <div className={styles.pageHeader()}>
        <Title Component="h1" level="1">
          Details route
        </Title>
        <Text className="text-muted-foreground">
          This page is pushed with the TanStack router adapter. Narrow mobile widths use directional horizontal slide
          push/pop transitions; desktop has no route animation, and reduced motion disables transitions.
        </Text>
      </div>
      <Section header="Host back and transitions">
        <Stack gap="sm">
          <Text>
            Press the fallback Back control in the top bar, the button below, or the host back button. The adapter maps
            history index changes to minis-push and minis-pop: horizontal slides on narrow mobile, while desktop and
            reduced motion update without route animation. Back, host Back, edge-swipe and history traversal skip the
            transition by default.
          </Text>
          <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground">
            Current route: <Code>/details</Code>
          </Text>
          <Stack direction="row" gap="sm" align="center" className="flex-wrap">
            <Button
              before={<IconArrowLeft aria-hidden="true" />}
              onClick={() => {
                if (canGoBack) router.history.back()
                else void navigate({ to: '/' })
              }}
            >
              Back to home
            </Button>
            <Button
              variant="secondary"
              before={<IconLayoutGrid aria-hidden="true" />}
              onClick={() => navigate({ to: '/showcase' })}
            >
              Open showcase
            </Button>
          </Stack>
        </Stack>
      </Section>
      <Section header="Back-button precedence">
        <Text>
          Overlays opened from any page intercept host Back first; once overlays close, the router bridge pops history
          with the matching pop transition.
        </Text>
      </Section>
    </Stack>
  )
}

function ShellLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  useEffect(() => {
    document.title = pageTitles[pathname] ?? 'MINIS PLAYGROUND'
  }, [pathname])
  const [controlsState, setControlsState] = useState<{ route: string; open: boolean } | null>(null)
  const controlsOpen = controlsState?.route === pathname ? controlsState.open : false
  const isDesktop = useMediaQuery('(min-width: 64rem)', true)
  const controlsVisible = isDesktop || controlsOpen
  const shellStyles = playgroundVariants({ controlsOpen })
  const controlsRef = useRef<HTMLDivElement>(null)
  const controlsButtonRef = useRef<HTMLButtonElement>(null)
  const focusInsideControlsRef = useRef(false)
  const pendingFocusRestoreRef = useRef(false)
  const controlsWereVisibleRef = useRef(controlsVisible)

  const markFocusRestore = () => {
    if (!isDesktop && controlsRef.current?.contains(document.activeElement)) {
      pendingFocusRestoreRef.current = true
    }
  }
  const closeControls = () => {
    markFocusRestore()
    setControlsState({ route: pathname, open: false })
  }

  useEffect(() => {
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null
      if (controlsRef.current?.contains(target)) {
        focusInsideControlsRef.current = true
      } else if (target instanceof HTMLElement && target !== document.body && target !== document.documentElement) {
        focusInsideControlsRef.current = false
      }
    }
    document.addEventListener('focusin', onFocusIn)
    return () => document.removeEventListener('focusin', onFocusIn)
  }, [])

  useEffect(() => {
    if (!controlsOpen) return undefined
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (!isDesktop && controlsRef.current?.contains(document.activeElement)) {
          pendingFocusRestoreRef.current = true
        }
        setControlsState({ route: pathname, open: false })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [controlsOpen, isDesktop, pathname])

  useEffect(() => {
    const wasVisible = controlsWereVisibleRef.current
    controlsWereVisibleRef.current = controlsVisible
    if (!wasVisible || controlsVisible) return
    const shouldRestoreFocus = pendingFocusRestoreRef.current || focusInsideControlsRef.current
    pendingFocusRestoreRef.current = false
    focusInsideControlsRef.current = false
    if (shouldRestoreFocus) controlsButtonRef.current?.focus()
  }, [controlsVisible])

  return (
    <div className="min-h-dvh bg-background pb-safe-bottom text-foreground">
      <TanStackBackButtonBridge />
      <NavBar
        position="sticky"
        className="[&>[data-slot=nav-bar-row]]:mx-auto [&>[data-slot=nav-bar-row]]:max-w-6xl [&>[data-slot=nav-bar-row]]:px-space-4"
        leading={
          <ControlSlot
            name="backButton"
            render={(state) => (
              <IconButton aria-label="Back" size="sm" onClick={state.press}>
                <IconArrowLeft aria-hidden="true" />
              </IconButton>
            )}
          />
        }
        title={
          <span className="flex min-w-0 items-center gap-space-2">
            <img
              src={`${import.meta.env.BASE_URL}logo.svg`}
              alt=""
              aria-hidden="true"
              width={24}
              height={24}
              className="size-icon-lg shrink-0"
            />
            <Subheadline Component="span" weight="2" className="truncate">
              MINIS PLAYGROUND
            </Subheadline>
            <Badge size="sm" className="bg-secondary text-muted-foreground" data-testid="minis-version">
              v{__MINIS_VERSION__}
            </Badge>
          </span>
        }
        actions={
          <>
            <SchemeTag />
            <IconButton
              ref={controlsButtonRef}
              size="sm"
              className={styles.controlsButton()}
              aria-label={controlsOpen ? 'Hide controls' : 'Show controls'}
              aria-expanded={controlsOpen}
              aria-controls="playground-controls"
              onClick={() => (controlsOpen ? closeControls() : setControlsState({ route: pathname, open: true }))}
            >
              {controlsOpen ? <IconX aria-hidden="true" /> : <IconAdjustments aria-hidden="true" />}
            </IconButton>
          </>
        }
      />
      <div className="pr-safe-right pl-safe-left">
        <div className={shellStyles.body()}>
          <div
            id="playground-controls"
            ref={controlsRef}
            className={shellStyles.sidebarShell()}
            data-testid="playground-controls-shell"
            aria-hidden={controlsVisible ? undefined : true}
            inert={controlsVisible ? undefined : true}
          >
            <div className={styles.sidebarRevealInner()}>
              <Surface
                Component="aside"
                variant="elevated"
                className={styles.sidebarAside()}
                aria-label="Playground controls"
                data-testid="playground-controls-panel"
              >
                <RouteNav pathname={pathname} onNavigate={isDesktop ? undefined : markFocusRestore} />
                <ThemeControls />
                <BridgePanel />
              </Surface>
            </div>
          </div>
          <main className="min-w-0 flex-1 pb-space-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}

const rootRoute = createRootRoute({ component: ShellLayout })
const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage })
const showcaseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/showcase',
  component: lazyRouteComponent(() => import('./showcase'), 'ShowcasePage'),
  pendingComponent: () => (
    <Text className="text-muted-foreground" role="status">
      Loading showcase…
    </Text>
  ),
})
const detailsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/details', component: DetailsPage })

function resolveRouterBasepath(): string {
  const base = import.meta.env.BASE_URL
  if (!base || base === '/') return '/'
  return base.replace(/\/+$/, '')
}

function createPlaygroundRouter() {
  return createRouter({
    routeTree: rootRoute.addChildren([homeRoute, showcaseRoute, detailsRoute]),
    basepath: resolveRouterBasepath(),
    history: createMinisHistory({ mode: 'browser' }),
    defaultViewTransition: createMinisViewTransition(),
  })
}

export function App() {
  const [router] = useState(createPlaygroundRouter)
  return (
    <PlaygroundThemeProvider>
      <RouterProvider router={router} />
    </PlaygroundThemeProvider>
  )
}
