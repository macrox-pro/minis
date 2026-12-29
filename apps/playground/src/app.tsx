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
import { useState } from 'react'
import type { ComponentProps, CSSProperties, ReactNode } from 'react'

import { OverlayLab } from './overlay-lab'
import { routeHref } from './routes'
import { PLAYGROUND_PRESETS, PlaygroundThemeProvider, usePlaygroundTheme } from './theme'

const navLinkVariants = tv({
  base: 'flex items-center justify-between rounded-control px-space-2 py-space-2 text-size-subheadline-2 leading-subheadline-2 no-underline hover:bg-secondary hover:no-underline focus-visible:ring-2 focus-visible:ring-ring',
  variants: {
    active: {
      true: 'bg-secondary font-weight-2 text-foreground',
      false: 'text-muted-foreground',
    },
  },
  defaultVariants: { active: false },
})

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/showcase', label: 'Showcase' },
  { to: '/details', label: 'Details' },
] as const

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

function RouteNav({ pathname }: { pathname: string }) {
  return (
    <Section header="Pages">
      <nav aria-label="Playground pages">
        <Stack gap="sm">
          {navItems.map((item) => {
            const active = pathname === item.to
            return (
              <RouteLink
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={navLinkVariants({ active })}
              >
                {item.label}
              </RouteLink>
            )
          })}
        </Stack>
      </nav>
    </Section>
  )
}

function ThemeControls() {
  const minisTheme = useMinisTheme()
  const { scheme, setScheme, presetKey, selectPreset, preset, selectCustomAccent, resetCustomAccent, accentValue } =
    usePlaygroundTheme()

  return (
    <Section header="Theme controls" data-testid="theme-controls">
      <Stack gap="md">
        <Field label="Color scheme" description="Auto follows the host scheme, then prefers-color-scheme.">
          <SegmentedControl
            name="color-scheme"
            value={scheme}
            onValueChange={(value) => setScheme(value as MinisColorScheme)}
            items={[
              { value: 'auto', label: 'Auto' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
        </Field>
        <Field label="Theme preset" description={preset.description}>
          <Select value={presetKey} onChange={(event) => selectPreset(event.target.value)}>
            {PLAYGROUND_PRESETS.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Accent color" description="Pick a custom accent or keep a preset palette.">
          <Input
            type="color"
            value={accentValue}
            onChange={(event) => selectCustomAccent(event.target.value)}
            className="h-control-md w-control-md cursor-pointer p-space-1"
          />
        </Field>
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Button variant="secondary" size="sm" onClick={resetCustomAccent} disabled={presetKey !== 'custom'}>
            Reset accent
          </Button>
          <Tag size="sm" data-testid="accent-value">
            {accentValue}
          </Tag>
        </Stack>
        <Text className="text-muted-foreground" data-testid="theme-summary">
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
  const launch = bridgeState.launch

  return (
    <Section header="Bridge state" data-testid="bridge-state">
      <Stack gap="sm">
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
        <Text className="text-muted-foreground" data-testid="bridge-launch">
          {launch
            ? `${launch.platform} · ${launch.os}${launch.locale ? ` · ${launch.locale}` : ''}${launch.startParam ? ` · start ${launch.startParam}` : ''}`
            : 'Launch data pending'}
        </Text>
        {bridgeState.error ? <Text className="text-destructive">{bridgeState.error.message}</Text> : null}
        <Text data-testid="safe-area-total">Safe area: {formatInsets(safeArea.total)}</Text>
        <Text className="text-muted-foreground" data-testid="safe-area-detail">
          Device {formatInsets(safeArea.device)} · Content {formatInsets(safeArea.content)}
        </Text>
        <Text className="text-muted-foreground" data-testid="host-theme">
          Host scheme {hostScheme ?? 'unknown'} · host palette {hostColors ? 'published' : 'absent'}
        </Text>
        {viewport ? (
          <Text className="text-muted-foreground" data-testid="viewport">
            Viewport {viewport.width}×{viewport.height}
          </Text>
        ) : null}
        {fullscreen ? (
          <Text className="text-muted-foreground" data-testid="fullscreen">
            Fullscreen {fullscreen.fullscreen ? 'on' : 'off'} · scope {fullscreen.scope}
          </Text>
        ) : null}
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
        <div
          className="rounded-control border border-dashed border-border bg-secondary p-space-1"
          style={insetStyle}
          data-testid="safe-area-preview"
        >
          <Surface variant="surface" className="p-space-3">
            <Text>
              This inner surface is padded by the live total safe-area insets: {formatInsets(safeArea.total)}.
            </Text>
          </Surface>
        </div>
        <Text className="text-muted-foreground">
          Source: {safeArea.source}. Safe-area utilities read host values and fall back to CSS environment insets.
        </Text>
      </Stack>
    </Section>
  )
}

function SchemeTag() {
  const minisTheme = useMinisTheme()
  return (
    <Tag size="sm" className="hidden sm:inline-flex" data-testid="resolved-scheme">
      {minisTheme.mode} · {minisTheme.colorScheme}
    </Tag>
  )
}

function HomePage() {
  const navigate = useNavigate()
  return (
    <Stack gap="lg">
      <Surface variant="elevated" className="flex flex-col gap-space-3 p-space-5">
        <LargeTitle>Minis Playground</LargeTitle>
        <Text className="text-muted-foreground">
          An interactive sandbox for @macrox-pro/minis with the Unibridge-aware MinisProvider, host diagnostics, theme
          presets and the shipped component catalog.
        </Text>
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Button onClick={() => navigate({ to: '/showcase' })}>Open component showcase</Button>
          <Button variant="secondary" onClick={() => navigate({ to: '/details' })}>
            Push details route
          </Button>
        </Stack>
        <Stack direction="row" gap="sm" align="center" className="flex-wrap">
          <Tag size="sm">Unibridge provider</Tag>
          <Tag size="sm">TanStack router + view transitions</Tag>
          <Tag size="sm">PWA</Tag>
        </Stack>
      </Surface>

      <Section header="Host integration">
        <Stack gap="sm">
          <Text>
            The playground mounts the provider from <Code>@macrox-pro/minis/unibridge</Code>, so host scheme, theme
            colors, safe-area CSS variables and the host back-button binder attach automatically. The browser PWA
            fallback renders app-owned fallback controls through ControlSlot.
          </Text>
          <Text className="text-muted-foreground">
            Bridge state, host palette and safe-area insets stay visible in the sidebar on every page.
          </Text>
          <Stack direction="row" gap="sm" align="center" className="flex-wrap">
            <Button variant="secondary" size="sm" onClick={() => navigate({ to: '/details' })}>
              Try host back on Details
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate({ to: '/showcase' })}>
              Browse the showcase
            </Button>
          </Stack>
        </Stack>
      </Section>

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
      <Stack gap="sm">
        <Title Component="h1" level="1">
          Details route
        </Title>
        <Text className="text-muted-foreground">
          This page is pushed with the TanStack router adapter and pops with the directional view transition.
        </Text>
      </Stack>
      <Section header="Host back and transitions">
        <Stack gap="sm">
          <Text>
            Press the fallback Back control in the top bar, the button below, or the host back button. The adapter maps
            history index changes to the minis-push and minis-pop view transitions.
          </Text>
          <Text className="text-muted-foreground">
            Current route: <Code>/details</Code>
          </Text>
          <Stack direction="row" gap="sm" align="center" className="flex-wrap">
            <Button
              onClick={() => {
                if (canGoBack) router.history.back()
                else void navigate({ to: '/' })
              }}
            >
              Back to home
            </Button>
            <Button variant="secondary" onClick={() => navigate({ to: '/showcase' })}>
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
  return (
    <div className="min-h-dvh bg-background pb-safe-bottom text-foreground">
      <TanStackBackButtonBridge />
      <NavBar
        position="sticky"
        leading={
          <ControlSlot
            name="backButton"
            render={(state) => (
              <IconButton aria-label="Back" size="md" onClick={state.press}>
                <span aria-hidden="true">←</span>
              </IconButton>
            )}
          />
        }
        title={
          <span className="flex min-w-0 items-center gap-space-2">
            <Subheadline Component="span" weight="2" className="truncate">
              Minis Playground
            </Subheadline>
            <Badge size="sm" className="bg-secondary text-muted-foreground" data-testid="minis-version">
              v{__MINIS_VERSION__}
            </Badge>
          </span>
        }
        actions={<SchemeTag />}
      />
      <div className="pr-safe-right pl-safe-left">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-space-4 px-space-4 py-space-4 lg:flex-row lg:items-start">
          <aside className="flex w-full shrink-0 flex-col gap-space-4 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:w-80 lg:overflow-y-auto">
            <RouteNav pathname={pathname} />
            <ThemeControls />
            <BridgePanel />
          </aside>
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
