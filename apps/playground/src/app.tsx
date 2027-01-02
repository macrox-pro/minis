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
  MinisBackButtonBridge,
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
  useTanStackNavigationAdapter,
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
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentProps, CSSProperties, ReactNode } from 'react'

import { useMediaQuery } from './hooks/use-media-query'
import { CapabilitiesLab } from './capabilities-lab'
import { OverlayLab } from './overlay-lab'
import { routeHref } from './routes'
import { StorageKeyRegistryProvider } from './storage-registry'
import { HOST_PREVIEW_OPTIONS, PLAYGROUND_PRESETS, PlaygroundThemeProvider, usePlaygroundTheme } from './theme'
import type { PlaygroundHostMode } from './theme'

type HistoryEntry = { key: string; index: number }
type PlaygroundHistory = ReturnType<typeof createMinisHistory>

type PlaygroundBackTransitionGate = {
  attach: () => void
  dispose: () => void
  request: () => boolean
  consume: (fromLocation: { state?: unknown } | undefined, toLocation: { state?: unknown } | undefined) => boolean
}

const playgroundBackTransitionGates = new WeakMap<object, PlaygroundBackTransitionGate>()

function readHistoryEntry(location: { state?: unknown } | undefined): HistoryEntry | undefined {
  const state = location?.state as { __TSR_key?: unknown; __TSR_index?: unknown } | undefined
  if (typeof state?.__TSR_key !== 'string' || !state.__TSR_key) return undefined
  if (typeof state.__TSR_index !== 'number' || !Number.isFinite(state.__TSR_index)) return undefined
  return { key: state.__TSR_key, index: state.__TSR_index }
}

export function createPlaygroundBackTransitionGate(history: PlaygroundHistory): PlaygroundBackTransitionGate {
  let currentEntry = readHistoryEntry(history.location)
  let requestedEntry: HistoryEntry | undefined
  let transitionTicket: { fromKey: string; toKey: string } | undefined
  let dispatching = false
  let unsubscribe: (() => void) | undefined
  let onPageHide: (() => void) | undefined

  const invalidate = () => {
    requestedEntry = undefined
    transitionTicket = undefined
    dispatching = false
  }

  return {
    attach() {
      if (unsubscribe || typeof window === 'undefined') return
      currentEntry = readHistoryEntry(history.location)
      unsubscribe = history.subscribe(({ location, action }) => {
        const previousEntry = currentEntry
        const requested = requestedEntry
        requestedEntry = undefined
        transitionTicket = undefined
        dispatching = false
        const nextEntry = readHistoryEntry(location)

        if (
          requested &&
          previousEntry &&
          nextEntry &&
          requested.key === previousEntry.key &&
          requested.index === previousEntry.index &&
          action.type === 'GO' &&
          action.index === -1 &&
          previousEntry.index > 0 &&
          nextEntry.index === previousEntry.index - 1 &&
          nextEntry.key !== previousEntry.key
        ) {
          transitionTicket = { fromKey: previousEntry.key, toKey: nextEntry.key }
        }
        currentEntry = nextEntry
      })
      onPageHide = invalidate
      window.addEventListener('pagehide', onPageHide)
    },
    dispose() {
      invalidate()
      unsubscribe?.()
      unsubscribe = undefined
      if (onPageHide && typeof window !== 'undefined') window.removeEventListener('pagehide', onPageHide)
      onPageHide = undefined
    },
    request() {
      if (dispatching) return true
      if (!history.canGoBack() || !currentEntry || currentEntry.index <= 0) return false
      transitionTicket = undefined
      requestedEntry = currentEntry
      dispatching = true
      history.go(-1)
      return true
    },
    consume(fromLocation, toLocation) {
      const ticket = transitionTicket
      transitionTicket = undefined
      const fromEntry = readHistoryEntry(fromLocation)
      const toEntry = readHistoryEntry(toLocation)
      return Boolean(
        ticket && fromEntry?.key === ticket.fromKey && toEntry?.key === ticket.toKey && fromEntry.key !== toEntry.key,
      )
    },
  }
}

function requestPlaygroundBack(router: object): boolean {
  return playgroundBackTransitionGates.get(router)?.request() ?? false
}

export function createPlaygroundViewTransition(
  backTransitionGate: PlaygroundBackTransitionGate,
  hasPendingRouteMatch: () => boolean,
): ReturnType<typeof createMinisViewTransition> {
  const defaultTransitionTypes = createMinisViewTransition().types
  const backTransitionTypes = createMinisViewTransition({ backTransition: true }).types
  return {
    types: (info) => {
      const isExplicitBack = backTransitionGate.consume(info.fromLocation, info.toLocation)
      if (hasPendingRouteMatch()) return false
      const selectedTypes = isExplicitBack ? backTransitionTypes : defaultTransitionTypes
      return typeof selectedTypes === 'function' ? selectedTypes(info) : selectedTypes
    },
  }
}

function supportsTypedViewTransitions(): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false
  const transitionDocument = document as Document & { startViewTransition?: unknown }
  return (
    typeof transitionDocument.startViewTransition === 'function' &&
    typeof window.CSS?.supports === 'function' &&
    window.CSS.supports('selector(:active-view-transition-type(a))')
  )
}

const playgroundVariants = tv({
  slots: {
    sidebarSection: 'gap-space-3 p-space-3',
    body: 'mx-auto flex w-full max-w-6xl flex-col px-space-4 py-space-4 lg:flex-row lg:items-start lg:gap-space-6',
    sidebarShell:
      'fixed inset-x-0 top-[calc(var(--minis-safe-top,0px)_+_var(--minis-size-control-lg)_+_1px_+_var(--minis-space-2))] z-20 grid max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-lg)-1px-var(--minis-space-2)-var(--minis-space-4))] w-full min-w-0 grid-rows-[0fr] overflow-hidden px-space-4 opacity-0 transition-[grid-template-rows,opacity] duration-[var(--minis-navigation-panel-duration)] ease-out motion-reduce:transition-none lg:sticky lg:top-[calc(var(--minis-safe-top,0px)_+_var(--minis-size-control-lg)_+_1px_+_var(--minis-space-4))] lg:right-auto lg:left-auto lg:z-auto lg:block lg:max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-lg)-1px-var(--minis-space-4)-var(--minis-space-4))] lg:w-80 lg:shrink-0 lg:px-0 lg:opacity-100 lg:transition-none',
    sidebarRevealInner: 'max-h-full min-h-0',
    sidebarAside:
      'flex max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-lg)-1px-var(--minis-space-2)-var(--minis-space-4))] min-h-0 w-full flex-col gap-space-3 overflow-y-auto overscroll-contain p-space-2 lg:max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-lg)-1px-var(--minis-space-4)-var(--minis-space-4))] lg:bg-transparent lg:p-0 lg:shadow-none',
    controlsButton: 'lg:hidden',
    navList: 'flex flex-col gap-space-1',
    page: 'flex flex-col gap-space-4',
    pageHeader: 'flex flex-col gap-space-2',
    hero: 'flex flex-col gap-space-3 p-space-4',
    overlaySection:
      'scroll-mt-[calc(var(--minis-safe-top,0px)_+_var(--minis-size-control-lg)_+_1px_+_var(--minis-space-4))]',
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
  base: 'min-h-control-sm w-full rounded-control px-space-2 text-size-subheadline-2 leading-subheadline-2 no-underline transition-colors duration-[var(--minis-navigation-color-duration)] hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] hover:no-underline focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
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
  const bridgeStatus = bridgeState.status
  const ready = bridgeStatus === 'ready'
  const pending = bridgeStatus === 'idle' || bridgeStatus === 'connecting'
  const previewMode = hostMode === 'auto' ? 'real host / browser detection' : `mock preview — ${hostOption.label}`
  const adapterSource =
    bridgeStatus === 'error'
      ? 'failed'
      : pending
        ? 'pending'
        : bridgeState.platform === 'browser'
          ? 'browser-fallback'
          : hostMode !== 'auto'
            ? 'mock preview'
            : 'native host'
  const fullscreenState = fullscreen
    ? fullscreen.fullscreen
      ? 'on'
      : 'off'
    : ready
      ? 'unavailable'
      : pending
        ? 'pending'
        : 'unavailable'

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
            : pending
              ? 'Fullscreen pending · waiting for a host snapshot (read-only)'
              : bridgeStatus === 'error'
                ? 'Fullscreen unavailable · bridge connection failed (read-only)'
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
        </Stack>
      </Section>

      <CapabilitiesLab />

      <SafeAreaPreview />

      <Section id="overlay-lab" tabIndex={-1} header="Overlay and host-back lab" className={styles.overlaySection()}>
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
          Narrow layouts use typed directional route transitions when supported and motion is allowed. Desktop,
          reduced-motion settings and browsers without typed View Transitions skip app animation. Only an explicit
          in-app Back button may request a matched reverse transition; browser/native swipe Back and host/system Back
          stay direct.
        </Text>
      </div>
      <Section header="Host back and transitions">
        <Stack gap="sm">
          <Text>
            Use the top-bar fallback or the button below for an explicit in-app Back request; a matched prior history
            entry may use the reverse transition when typed View Transitions are supported. Native/browser swipe Back
            and host/system Back remain direct. Desktop, reduced motion, unsupported browsers and pending route matches
            skip app transitions.
          </Text>
          <Text className="text-size-caption-1 leading-caption-1 text-muted-foreground">
            Current route: <Code>/details</Code>
          </Text>
          <Stack direction="row" gap="sm" align="center" className="flex-wrap">
            <Button
              before={<IconArrowLeft aria-hidden="true" />}
              onClick={() => {
                if (!canGoBack || !requestPlaygroundBack(router)) void navigate({ to: '/' })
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
          Overlays opened from any page intercept host Back first. Closing an overlay leaves route history unchanged;
          host hardware Back then pops the route directly, without an app View Transition.
        </Text>
      </Section>
    </Stack>
  )
}

function ShellLayout() {
  const router = useRouter()
  const navigationAdapter = useTanStackNavigationAdapter()
  const fallbackBackPressRef = useRef(false)
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const backButtonAdapter = useMemo(
    () => ({
      ...navigationAdapter,
      back: () => {
        if (fallbackBackPressRef.current && requestPlaygroundBack(router)) return
        navigationAdapter.back()
      },
    }),
    [navigationAdapter, router],
  )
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
  const previousPathnameRef = useRef(pathname)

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
    return router.subscribe('onRendered', ({ toLocation }) => {
      if (toLocation.pathname === previousPathnameRef.current) return
      previousPathnameRef.current = toLocation.pathname
      if (controlsState?.open && !isDesktop) pendingFocusRestoreRef.current = true
      setControlsState(null)
    })
  }, [controlsState, isDesktop, router])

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
      <MinisBackButtonBridge adapter={backButtonAdapter} />
      <NavBar
        position="sticky"
        className="[&>[data-slot=nav-bar-row]]:mx-auto [&>[data-slot=nav-bar-row]]:max-w-6xl [&>[data-slot=nav-bar-row]]:px-space-4"
        leading={
          <ControlSlot
            name="backButton"
            render={(state) => (
              <IconButton
                aria-label="Back"
                size="sm"
                onClick={() => {
                  fallbackBackPressRef.current = true
                  try {
                    state.press()
                  } finally {
                    fallbackBackPressRef.current = false
                  }
                }}
              >
                <IconArrowLeft aria-hidden="true" />
              </IconButton>
            )}
          />
        }
        title={
          <Stack direction="row" gap="sm" align="center" className="min-w-0">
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
          </Stack>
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
            <StorageKeyRegistryProvider>
              <Outlet />
            </StorageKeyRegistryProvider>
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
  const history = createMinisHistory({ mode: 'browser' })
  const backTransitionGate = createPlaygroundBackTransitionGate(history)
  const routerRef: { current?: { state: { matches: Array<{ status: string }> } } } = {}
  const nextRouter = createRouter({
    routeTree: rootRoute.addChildren([homeRoute, showcaseRoute, detailsRoute]),
    basepath: resolveRouterBasepath(),
    history,
    scrollRestoration: true,
    defaultViewTransition: supportsTypedViewTransitions()
      ? createPlaygroundViewTransition(
          backTransitionGate,
          () => routerRef.current?.state.matches.some((match) => match.status === 'pending') ?? false,
        )
      : false,
  })
  routerRef.current = nextRouter
  playgroundBackTransitionGates.set(nextRouter, backTransitionGate)
  return nextRouter
}

export function App() {
  const [router] = useState(createPlaygroundRouter)
  useEffect(() => {
    const backTransitionGate = playgroundBackTransitionGates.get(router)
    backTransitionGate?.attach()
    return () => backTransitionGate?.dispose()
  }, [router])
  return (
    <PlaygroundThemeProvider>
      <RouterProvider router={router} />
    </PlaygroundThemeProvider>
  )
}
