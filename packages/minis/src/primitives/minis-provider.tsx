import type { ThemeColors } from '@unibridge/core'
import { BridgeContext, UnibridgeProvider, useColorScheme, useThemeColors } from '@unibridge/react'
import type { UnibridgeProviderProps } from '@unibridge/react'
import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import { cn } from '../lib/cn'
import type { MinisColorScheme, ResolvedColorScheme } from '../lib/types'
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

function subscribeSystemColorScheme(onChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
  const media = window.matchMedia(DARK_MEDIA_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function getSystemColorSchemeSnapshot(): ResolvedColorScheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light'
  return window.matchMedia(DARK_MEDIA_QUERY).matches ? 'dark' : 'light'
}

function getServerColorSchemeSnapshot(): ResolvedColorScheme {
  return 'light'
}

function useSystemColorScheme(): ResolvedColorScheme {
  return useSyncExternalStore(subscribeSystemColorScheme, getSystemColorSchemeSnapshot, getServerColorSchemeSnapshot)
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
  const systemScheme = useSystemColorScheme()

  const resolvedScheme: ResolvedColorScheme = colorScheme === 'auto' ? (hostScheme ?? systemScheme) : colorScheme

  const cssVars = useMemo(() => resolveMinisThemeCssVars({ accent, theme }), [accent, theme])

  // Dedicated portal node appended to document.body so overlays escape overflow/transform clipping
  // while inheriting the exact scoped `data-minis-theme` and `--minis-override-*` CSS variables.
  const [portalNode] = useState<HTMLDivElement | null>(() => {
    if (typeof document === 'undefined') return null
    const el = document.createElement('div')
    el.setAttribute('data-minis-portal-root', '')
    return el
  })

  useEffect(() => {
    if (!portalNode || typeof document === 'undefined') return undefined
    document.body.appendChild(portalNode)
    return () => {
      portalNode.remove()
    }
  }, [portalNode])

  useEffect(() => {
    if (!portalNode) return undefined
    portalNode.setAttribute('data-minis-theme', resolvedScheme)
    portalNode.classList.toggle('dark', resolvedScheme === 'dark')

    const entries = Object.entries(cssVars)
    for (const [name, value] of entries) {
      portalNode.style.setProperty(name, value)
    }
    return () => {
      for (const [name] of entries) {
        portalNode.style.removeProperty(name)
      }
    }
  }, [portalNode, resolvedScheme, cssVars])

  useEffect(() => {
    if (!syncDocumentTheme || typeof document === 'undefined') return undefined
    const root = document.documentElement
    const prevAttr = root.getAttribute('data-minis-theme')
    const hadDark = root.classList.contains('dark')

    root.setAttribute('data-minis-theme', resolvedScheme)
    root.classList.toggle('dark', resolvedScheme === 'dark')

    const entries = Object.entries(cssVars)
    for (const [name, value] of entries) {
      root.style.setProperty(name, value)
    }

    return () => {
      if (prevAttr === null) root.removeAttribute('data-minis-theme')
      else root.setAttribute('data-minis-theme', prevAttr)
      root.classList.toggle('dark', hadDark)
      for (const [name] of entries) {
        root.style.removeProperty(name)
      }
    }
  }, [syncDocumentTheme, resolvedScheme, cssVars])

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

  return (
    <UnibridgeProvider
      {...unibridge}
      safeArea={{ cssVars: true, ...unibridge?.safeArea }}
      theme={{ cssVars: true, ...unibridge?.theme }}
    >
      {inner}
    </UnibridgeProvider>
  )
}
