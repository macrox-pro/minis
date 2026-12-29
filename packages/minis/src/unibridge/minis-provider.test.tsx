import type { BackState, ColorScheme, ThemeColors, ThemeFeature } from '@unibridge/core'
import { createMockBridge } from '@unibridge/core/mock'
import { UnibridgeProvider, useBackButton, useViewport } from '@unibridge/react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useMinisTheme } from '../primitives'
import { MinisProvider } from './index'

function ThemeInspector({ testId = 'inspector' }: { testId?: string }) {
  const theme = useMinisTheme()
  return (
    <div
      data-testid={testId}
      data-scheme={theme.colorScheme}
      data-mode={theme.mode}
      data-has-host={theme.hostColors ? 'yes' : 'no'}
      data-host-bg={theme.hostColors?.background ?? ''}
    >
      {theme.colorScheme}
    </div>
  )
}

function createMutableThemeFeature(
  scheme: ColorScheme,
  initialColors?: ThemeColors,
): ThemeFeature & {
  setColors: (next: ThemeColors | undefined) => void
  setScheme: (next: ColorScheme) => void
} {
  let current = scheme
  let colors = initialColors ? Object.freeze({ ...initialColors }) : undefined
  const listeners = new Set<(value: ColorScheme) => void>()

  return {
    colorScheme: () => current,
    colors: () => colors,
    subscribe(handler) {
      listeners.add(handler)
      return () => {
        listeners.delete(handler)
      }
    },
    setColors(next) {
      colors = next ? Object.freeze({ ...next }) : undefined
      for (const handler of listeners) handler(current)
    },
    setScheme(next) {
      current = next
      for (const handler of listeners) handler(current)
    },
  }
}

function BackProbe({ handler, enabled = true }: { handler: () => void; enabled?: boolean }) {
  useBackButton(handler, enabled)
  return null
}

function ViewportProbe() {
  const viewport = useViewport()
  return <span data-testid="viewport">{viewport ? `${viewport.width}x${viewport.height}` : 'unknown'}</span>
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  document.documentElement.removeAttribute('data-minis-theme')
  document.documentElement.classList.remove('dark')
  for (const name of [
    '--minis-override-primary',
    '--minis-override-background',
    '--ub-theme-background',
    '--ub-safe-top',
    '--ub-safe-bottom',
  ]) {
    document.documentElement.style.removeProperty(name)
  }
})

describe('MinisProvider (/unibridge integration)', () => {
  it('mounts UnibridgeProvider with safe-area/theme CSS vars and mirrors host scheme and colors', async () => {
    const bridge = createMockBridge({
      platform: 'telegram',
      colorScheme: 'dark',
      themeColors: { background: '#17212b' },
    })

    render(
      <MinisProvider colorScheme="auto" unibridge={{ bridge }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'dark')
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-mode', 'auto')
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-host-bg', '#17212b')
    expect(document.documentElement).toHaveAttribute('data-minis-theme', 'dark')
    expect(document.documentElement).toHaveClass('dark')
    expect(document.documentElement.style.getPropertyValue('--ub-theme-background')).toBe('#17212b')
    expect(document.documentElement.style.getPropertyValue('--ub-safe-top')).toBe('44px')
    expect(document.documentElement.style.getPropertyValue('--ub-safe-bottom')).toBe('34px')
    const portal = document.querySelector('[data-minis-portal-root]') as HTMLElement
    expect(portal.style.getPropertyValue('--ub-theme-background')).toBe('')
    expect(portal.style.getPropertyValue('--minis-override-background')).toBe('')
  })

  it('follows live host scheme/colors and keeps explicit colorScheme overrides', async () => {
    const theme = createMutableThemeFeature('light', { background: '#111111' })
    const bridge = createMockBridge({ platform: 'telegram', colorScheme: 'light', features: { theme } })

    const { rerender } = render(
      <MinisProvider colorScheme="auto" unibridge={{ bridge }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'light')
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-host-bg', '#111111')

    await act(async () => {
      theme.setScheme('dark')
      theme.setColors({ background: '#222222' })
    })
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'dark')
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-host-bg', '#222222')
    expect(document.documentElement.style.getPropertyValue('--ub-theme-background')).toBe('#222222')

    rerender(
      <MinisProvider colorScheme="light" unibridge={{ bridge }}>
        <ThemeInspector />
      </MinisProvider>,
    )
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'light')
    expect(document.documentElement.style.getPropertyValue('--ub-theme-background')).toBe('#222222')
  })

  it('honours unibridge cssVars overrides and nests under an existing UnibridgeProvider without double-mounting', async () => {
    const outer = createMockBridge({
      platform: 'telegram',
      colorScheme: 'dark',
      themeColors: { background: '#17212b' },
    })
    const ignored = createMockBridge({ platform: 'telegram', colorScheme: 'light' })
    const connectIgnored = vi.spyOn(ignored, 'connect')

    render(
      <UnibridgeProvider bridge={outer}>
        <MinisProvider
          colorScheme="auto"
          unibridge={{ bridge: ignored, theme: { cssVars: false }, safeArea: { cssVars: false } }}
        >
          <ThemeInspector />
        </MinisProvider>
      </UnibridgeProvider>,
    )

    await act(async () => {
      await outer.connect()
    })

    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'dark')
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-host-bg', '#17212b')
    expect(document.documentElement.style.getPropertyValue('--ub-theme-background')).toBe('')
    expect(document.documentElement.style.getPropertyValue('--ub-safe-top')).toBe('')
    expect(connectIgnored).not.toHaveBeenCalled()
  })

  it('forwards controls/fallbacks and viewport (including 0.4.2 host viewport) through unibridge', async () => {
    const bridge = createMockBridge({
      platform: 'browser',
      colorScheme: 'light',
      viewport: { width: 430, height: 932 },
    })
    const onPress = vi.fn()

    function BackFallback({ press }: BackState) {
      return (
        <button type="button" onClick={press}>
          Host back
        </button>
      )
    }

    render(
      <MinisProvider
        unibridge={{
          bridge,
          controls: { eagerFallback: true },
          fallbacks: { backButton: BackFallback },
          viewport: { width: 320 },
        }}
      >
        <BackProbe handler={onPress} />
        <ViewportProbe />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    const fallback = screen.getByRole('button', { name: 'Host back' })
    fireEvent.click(fallback)
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('viewport')).toHaveTextContent('320x932')
  })
})
