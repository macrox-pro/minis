import { Link, Outlet, RouterProvider, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { MinisPortal, fromTelegramThemeParams, useMinisTheme } from '@macrox-pro/minis'
import type { MinisColorScheme, MinisThemeOverrides } from '@macrox-pro/minis'
import { MinisProvider } from '@macrox-pro/minis/unibridge'
import {
  TanStackBackButtonBridge,
  createMinisHistory,
  createMinisViewTransition,
} from '@macrox-pro/minis/router-tanstack'
import { ControlSlot, useBridgeState, useSafeArea } from '@unibridge/react'
import { useState, useSyncExternalStore } from 'react'

const TELEGRAM_PRESETS: Record<string, { label: string; theme?: MinisThemeOverrides; accent?: string }> = {
  host: { label: 'Host / Defaults' },
  violet: { label: 'Accent: Violet', accent: '#7c3aed' },
  emerald: { label: 'Accent: Emerald', accent: '#059669' },
  telegramNight: {
    label: 'Telegram Night ThemeParams',
    theme: fromTelegramThemeParams({
      bg_color: '#17212b',
      secondary_bg_color: '#232e3c',
      section_bg_color: '#1e2833',
      header_bg_color: '#17212b',
      bottom_bar_bg_color: '#101820',
      text_color: '#f5f5f5',
      hint_color: '#708499',
      subtitle_text_color: '#7f91a4',
      section_header_text_color: '#6ab3f3',
      link_color: '#6ab3f3',
      button_color: '#5288c1',
      button_text_color: '#ffffff',
      accent_text_color: '#6ab2f2',
      destructive_text_color: '#ec3942',
      section_separator_color: '#0d141c',
    }),
  },
}

function ShellLayout() {
  const bridgeState = useBridgeState()
  const safeArea = useSafeArea()

  return (
    <div className="min-h-dvh bg-background pt-safe-top pr-safe-right pb-safe-bottom pl-safe-left text-foreground">
      <TanStackBackButtonBridge />
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-header px-4 py-3">
        <div className="flex items-center gap-3">
          <ControlSlot
            name="backButton"
            render={(state) => (
              <button
                type="button"
                onClick={state.press}
                className="rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-foreground"
              >
                ← Back
              </button>
            )}
          />
          <span className="text-sm font-semibold text-foreground">
            @macrox-pro/minis{' '}
            <span className="font-normal text-muted-foreground" data-testid="minis-version">
              v{__MINIS_VERSION__}
            </span>
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          {bridgeState.platform} · {bridgeState.status} · safe-top {safeArea.total.top}px
        </span>
      </header>
      <main className="mx-auto max-w-2xl p-4">
        <Outlet />
      </main>
    </div>
  )
}

function subscribeDocumentStyle(onChange: () => void): () => void {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return () => {}
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
  return () => observer.disconnect()
}

function getHasHostBgVarSnapshot(): boolean {
  if (typeof document === 'undefined') return false
  return document.documentElement.style.getPropertyValue('--ub-theme-background').trim().length > 0
}

function getHasHostBgVarServerSnapshot(): boolean {
  return false
}

function HomePage() {
  const minisTheme = useMinisTheme()
  const [portalOpen, setPortalOpen] = useState(false)
  const hasHostBgVar = useSyncExternalStore(
    subscribeDocumentStyle,
    getHasHostBgVarSnapshot,
    getHasHostBgVarServerSnapshot,
  )

  return (
    <div className="space-y-6">
      <section className="space-y-2 rounded-xl border border-border bg-surface p-4">
        <h1 className="text-lg font-semibold text-foreground">Foundation Sandbox</h1>
        <p className="text-sm text-muted-foreground">
          Resolved scheme: <strong className="text-accent">{minisTheme.colorScheme}</strong> (mode: {minisTheme.mode}) ·{' '}
          <code>--ub-theme-background</code>: {hasHostBgVar ? 'present' : 'absent'}. Navigate to test directional View
          Transitions and host back-button wiring.
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <Link to="/details" className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
            Push Details Route →
          </Link>
          <button
            type="button"
            onClick={() => setPortalOpen((open) => !open)}
            className="rounded-lg border border-border bg-secondary px-3 py-2 text-sm font-medium text-foreground"
          >
            {portalOpen ? 'Close Portal Probe' : 'Open Portal Probe'}
          </button>
        </div>
      </section>

      {portalOpen ? (
        <MinisPortal>
          <div className="fixed right-4 bottom-4 left-4 mx-auto max-w-md rounded-xl border border-border bg-surface p-4 text-sm text-foreground shadow-lg">
            <div className="flex items-center justify-between gap-4">
              <span>
                Mounted in <code className="text-accent">[data-minis-portal-root]</code> (scheme:{' '}
                <strong className="text-accent">{minisTheme.colorScheme}</strong>).
              </span>
              <button
                type="button"
                onClick={() => setPortalOpen(false)}
                className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
              >
                Close
              </button>
            </div>
          </div>
        </MinisPortal>
      ) : null}
    </div>
  )
}

function DetailsPage() {
  const safeArea = useSafeArea()
  return (
    <div className="space-y-4 rounded-xl border border-border bg-surface p-4">
      <h1 className="text-lg font-semibold text-foreground">Details Route</h1>
      <p className="text-sm text-muted-foreground">
        Press the native host back button (or the fallback Back button in the header) to pop back to Home with a
        directional View Transition.
      </p>
      <dl className="grid grid-cols-2 gap-2 text-xs text-subtitle">
        <div>Safe source: {safeArea.source}</div>
        <div>
          Insets: {safeArea.total.top}/{safeArea.total.right}/{safeArea.total.bottom}/{safeArea.total.left}px
        </div>
      </dl>
      <Link to="/" className="inline-block text-sm font-medium text-link underline">
        Return Home
      </Link>
    </div>
  )
}

const rootRoute = createRootRoute({ component: ShellLayout })
const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage })
const detailsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/details', component: DetailsPage })

function resolveRouterBasepath(): string {
  const base = import.meta.env.BASE_URL
  if (!base || base === '/') return '/'
  return base.replace(/\/+$/, '')
}

const router = createRouter({
  routeTree: rootRoute.addChildren([homeRoute, detailsRoute]),
  basepath: resolveRouterBasepath(),
  history: createMinisHistory({ mode: 'browser' }),
  defaultViewTransition: createMinisViewTransition(),
})

export function App() {
  const [scheme, setScheme] = useState<MinisColorScheme>('auto')
  const [presetKey, setPresetKey] = useState<string>('host')
  const [customAccent, setCustomAccent] = useState<string>('')

  const preset = TELEGRAM_PRESETS[presetKey] ?? TELEGRAM_PRESETS['host']!
  const effectiveAccent = customAccent || preset.accent

  return (
    <MinisProvider
      colorScheme={scheme}
      accent={effectiveAccent}
      theme={preset.theme}
      unibridge={{ controls: { eagerFallback: true } }}
    >
      <div className="border-b border-border bg-secondary px-4 py-2 text-xs text-foreground">
        <div className="mx-auto flex max-w-2xl flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Scheme:</span>
            <select
              value={scheme}
              onChange={(event) => setScheme(event.target.value as MinisColorScheme)}
              className="rounded border border-border bg-surface px-2 py-1 text-foreground"
            >
              <option value="auto">auto</option>
              <option value="light">light</option>
              <option value="dark">dark</option>
            </select>
          </label>

          <label className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Preset:</span>
            <select
              value={presetKey}
              onChange={(event) => {
                setPresetKey(event.target.value)
                setCustomAccent('')
              }}
              className="rounded border border-border bg-surface px-2 py-1 text-foreground"
            >
              {Object.entries(TELEGRAM_PRESETS).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Accent:</span>
            <input
              type="color"
              value={customAccent || '#2563eb'}
              onChange={(event) => setCustomAccent(event.target.value)}
              aria-label="Custom accent color"
              className="h-6 w-8 cursor-pointer rounded border border-border bg-surface"
            />
            {customAccent ? (
              <button type="button" onClick={() => setCustomAccent('')} className="text-link underline">
                reset
              </button>
            ) : null}
          </label>
        </div>
      </div>

      <RouterProvider router={router} />
    </MinisProvider>
  )
}
