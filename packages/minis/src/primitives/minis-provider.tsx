import type { ThemeColors } from '@unibridge/core'
import { BridgeContext, UnibridgeProvider, useColorScheme, useThemeColors } from '@unibridge/react'
import type { UnibridgeProviderProps } from '@unibridge/react'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import { cn } from '../lib/cn'
import type { MinisColorScheme, ResolvedColorScheme } from '../lib/types'
import { useMediaQuery } from '../lib/use-media-query'
import { PortalContext } from './portal'
import { resolveMinisThemeCssVars } from './theme'
import type { MinisAccent, MinisThemeOverrides } from './theme'

export interface MinisThemeContextValue {
  /** Resolved active color scheme (`'light'` or `'dark'`). */
  colorScheme: ResolvedColorScheme
  /** Configured color scheme mode (`'auto'`, `'light'`, or `'dark'`). */
  mode: MinisColorScheme
  /** Active accent override passed to `<MinisProvider>`. */
  accent?: MinisAccent
  /** Active semantic theme overrides passed to `<MinisProvider>`. */
  theme?: MinisThemeOverrides
  /** Host-published palette from `@unibridge/react` (`undefined` when host only reports light/dark). */
  hostColors?: ThemeColors
}

export const MinisThemeContext = createContext<MinisThemeContextValue | null>(null)

export function useMinisTheme(): MinisThemeContextValue {
  const value = useContext(MinisThemeContext)
  if (!value) throw new Error('useMinisTheme must be used inside <MinisProvider>')
  return value
}

export interface MinisProviderProps {
  /** Color scheme mode. `'auto'` follows `@unibridge/react` `useColorScheme()`, then `prefers-color-scheme`. */
  colorScheme?: MinisColorScheme
  /** Accent color shorthand (CSS color string or structured accent overrides). */
  accent?: MinisAccent
  /** Semantic color overrides (highest precedence over host `--ub-theme-*` and Minis defaults). */
  theme?: MinisThemeOverrides
  /**
   * Sync `data-minis-theme` and `.dark` onto `document.documentElement`.
   * Defaults to `true` for the outermost `<MinisProvider>` and `false` for nested providers.
   */
  syncDocumentTheme?: boolean
  /**
   * Options forwarded to `<UnibridgeProvider>` when `<MinisProvider>` mounts its own bridge.
   * Ignored when nested inside an existing `<UnibridgeProvider>`.
   */
  unibridge?: Omit<UnibridgeProviderProps, 'children'>
  /** Optional class name for the Minis root wrapper. */
  className?: string
  children?: ReactNode
}

const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)'

function usePortalRoot(): HTMLDivElement | null {
  const [portalNode] = useState<HTMLDivElement | null>(() => {
    if (typeof document === 'undefined') return null
    const element = document.createElement('div')
    element.setAttribute('data-minis-portal-root', '')
    return element
  })

  useEffect(() => {
    if (!portalNode || typeof document === 'undefined') return undefined
    document.body.appendChild(portalNode)
    return () => {
      portalNode.remove()
    }
  }, [portalNode])

  return portalNode
}

/**
 * Writes scheme, `.dark`, and `--minis-override-*` onto `element`.
 * `restorePrevious` restores the previous attribute, dark class and inline variables
 * (documentElement). The portal node is removed separately and only drops its vars.
 */
function useThemeSurface(
  element: HTMLElement | null,
  scheme: ResolvedColorScheme,
  cssVars: Record<string, string>,
  restorePrevious: boolean,
) {
  useEffect(() => {
    if (!element) return undefined
    const prevAttr = restorePrevious ? element.getAttribute('data-minis-theme') : null
    const hadDark = restorePrevious ? element.classList.contains('dark') : false

    const previous = Object.keys(cssVars).map((name) => ({
      name,
      value: restorePrevious ? element.style.getPropertyValue(name) : '',
      priority: restorePrevious ? element.style.getPropertyPriority(name) : '',
    }))
    element.setAttribute('data-minis-theme', scheme)
    element.classList.toggle('dark', scheme === 'dark')
    for (const [name, value] of Object.entries(cssVars)) {
      element.style.setProperty(name, value)
    }

    return () => {
      if (restorePrevious) {
        if (prevAttr === null) element.removeAttribute('data-minis-theme')
        else element.setAttribute('data-minis-theme', prevAttr)
        element.classList.toggle('dark', hadDark)
      }
      for (const { name, value, priority } of previous) {
        element.style.setProperty(name, value, priority)
      }
    }
  }, [element, scheme, cssVars, restorePrevious])
}

function bridgeWithCssVars(unibridge: MinisProviderProps['unibridge']): Omit<UnibridgeProviderProps, 'children'> {
  return {
    ...unibridge,
    safeArea: { cssVars: true, ...unibridge?.safeArea },
    theme: { cssVars: true, ...unibridge?.theme },
  }
}

interface MinisInnerProviderProps {
  colorScheme: MinisColorScheme
  accent?: MinisAccent
  theme?: MinisThemeOverrides
  syncDocumentTheme: boolean
  className?: string
  children?: ReactNode
}

function MinisInnerProvider({
  colorScheme,
  accent,
  theme,
  syncDocumentTheme,
  className,
  children,
}: MinisInnerProviderProps) {
  const hostScheme = useColorScheme()
  const hostColors = useThemeColors()
  const preferredScheme = colorScheme === 'auto' ? hostScheme : colorScheme
  const systemDark = useMediaQuery(preferredScheme == null ? DARK_MEDIA_QUERY : null, false)
  const resolvedScheme = preferredScheme ?? (systemDark ? 'dark' : 'light')
  const cssVars = useMemo(() => resolveMinisThemeCssVars({ accent, theme }), [accent, theme])
  const portalNode = usePortalRoot()
  const documentTarget = syncDocumentTheme && typeof document !== 'undefined' ? document.documentElement : null

  useThemeSurface(portalNode, resolvedScheme, cssVars, false)
  useThemeSurface(documentTarget, resolvedScheme, cssVars, true)

  const contextValue = useMemo<MinisThemeContextValue>(
    () => ({
      colorScheme: resolvedScheme,
      mode: colorScheme,
      accent,
      theme,
      hostColors,
    }),
    [resolvedScheme, colorScheme, accent, theme, hostColors],
  )

  return (
    <MinisThemeContext value={contextValue}>
      <PortalContext value={portalNode}>
        <div
          data-minis-root=""
          data-minis-theme={resolvedScheme}
          className={cn(resolvedScheme === 'dark' && 'dark', className)}
          style={cssVars as CSSProperties}
        >
          {children}
        </div>
      </PortalContext>
    </MinisThemeContext>
  )
}

/**
 * Root SDK provider for `@macrox-pro/minis`.
 * Automatically mounts `<UnibridgeProvider>` (with safe-area and theme CSS variables enabled)
 * when no ancestor `<UnibridgeProvider>` is present, manages color scheme & accent/theme overrides,
 * and creates a theme-synced portal root for overlays.
 */
export function MinisProvider({
  colorScheme = 'auto',
  accent,
  theme,
  syncDocumentTheme,
  unibridge,
  className,
  children,
}: MinisProviderProps) {
  const existingBridge = useContext(BridgeContext)
  const existingMinis = useContext(MinisThemeContext)
  const shouldSyncDoc = syncDocumentTheme ?? existingMinis === null

  const inner = (
    <MinisInnerProvider
      colorScheme={colorScheme}
      accent={accent}
      theme={theme}
      syncDocumentTheme={shouldSyncDoc}
      className={className}
    >
      {children}
    </MinisInnerProvider>
  )

  if (existingBridge) return inner

  return <UnibridgeProvider {...bridgeWithCssVars(unibridge)}>{inner}</UnibridgeProvider>
}
