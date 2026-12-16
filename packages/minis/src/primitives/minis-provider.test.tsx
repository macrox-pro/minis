import type { ColorScheme, ThemeColors, ThemeFeature } from '@unibridge/core'
import { createMockBridge } from '@unibridge/core/mock'
import { UnibridgeProvider } from '@unibridge/react'
import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { MinisFloatingPortal, MinisPortal, MinisProvider, fromTelegramThemeParams, useMinisTheme } from './index'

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

function createMatchMediaStub(initialMatches: boolean) {
  let matches = initialMatches
  const listeners = new Set<(event: MediaQueryListEvent) => void>()

  const media = {
    get matches() {
      return matches
    },
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addEventListener(_type: string, listener: EventListenerOrEventListenerObject) {
      if (typeof listener === 'function') listeners.add(listener as (event: MediaQueryListEvent) => void)
    },
    removeEventListener(_type: string, listener: EventListenerOrEventListenerObject) {
      if (typeof listener === 'function') listeners.delete(listener as (event: MediaQueryListEvent) => void)
    },
    addListener() {},
    removeListener() {},
    dispatchEvent() {
      return false
    },
    setMatches(next: boolean) {
      matches = next
      const event = { matches: next } as MediaQueryListEvent
      for (const listener of listeners) listener(event)
    },
  }

  return {
    media: media as MediaQueryList & { setMatches: (next: boolean) => void },
    install() {
      vi.stubGlobal(
        'matchMedia',
        vi.fn((query: string) => {
          if (query === '(prefers-color-scheme: dark)') return media
          return {
            matches: false,
            media: query,
            onchange: null,
            addEventListener() {},
            removeEventListener() {},
            addListener() {},
            removeListener() {},
            dispatchEvent() {
              return false
            },
          } as MediaQueryList
        }),
      )
    },
  }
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

afterEach(() => {
  vi.unstubAllGlobals()
  document.documentElement.removeAttribute('data-minis-theme')
  document.documentElement.classList.remove('dark')
  for (const name of [
    '--minis-override-primary',
    '--minis-override-accent',
    '--minis-override-link',
    '--minis-override-ring',
    '--minis-override-background',
    '--ub-theme-background',
    '--ub-safe-top',
    '--ub-safe-bottom',
  ]) {
    document.documentElement.style.removeProperty(name)
  }
})

describe('MinisProvider and MinisPortal', () => {
  it('syncs color scheme from @unibridge/react host when mode is auto', async () => {
    const bridge = createMockBridge({ platform: 'telegram', colorScheme: 'dark' })

    render(
      <UnibridgeProvider bridge={bridge}>
        <MinisProvider>
          <ThemeInspector />
        </MinisProvider>
      </UnibridgeProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'dark')
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-mode', 'auto')
    expect(document.documentElement).toHaveAttribute('data-minis-theme', 'dark')
    expect(document.documentElement).toHaveClass('dark')
  })

  it('keeps mode auto while resolved scheme follows a connected dark host', async () => {
    const bridge = createMockBridge({ platform: 'telegram', colorScheme: 'dark' })

    render(
      <MinisProvider colorScheme="auto" unibridge={{ bridge }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    expect(screen.getByTestId('inspector')).toHaveAttribute('data-mode', 'auto')
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'dark')
  })

  it('updates auto from matchMedia while the bridge is not ready', async () => {
    const stub = createMatchMediaStub(false)
    stub.install()
    const bridge = createMockBridge({ platform: 'telegram', colorScheme: 'light' })

    render(
      <MinisProvider colorScheme="auto" unibridge={{ bridge, autoConnect: false }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'light')

    await act(async () => {
      stub.media.setMatches(true)
    })

    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'dark')
  })

  it('resolves auto to light when matchMedia matches is false before the bridge is ready', async () => {
    const stub = createMatchMediaStub(false)
    stub.install()
    const bridge = createMockBridge({ platform: 'telegram', colorScheme: 'dark' })

    render(
      <MinisProvider colorScheme="auto" unibridge={{ bridge, autoConnect: false }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'light')
  })

  it('removes class dark from root, portal, and documentElement when rerendering light', async () => {
    const bridge = createMockBridge({ platform: 'browser', colorScheme: 'light' })

    const { rerender } = render(
      <MinisProvider colorScheme="dark" unibridge={{ bridge }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    const root = document.querySelector('[data-minis-root]') as HTMLElement
    const portal = document.querySelector('[data-minis-portal-root]') as HTMLElement
    expect(root).toHaveClass('dark')
    expect(portal).toHaveClass('dark')
    expect(document.documentElement).toHaveClass('dark')

    rerender(
      <MinisProvider colorScheme="light" unibridge={{ bridge }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    expect(root).not.toHaveClass('dark')
    expect(portal).not.toHaveClass('dark')
    expect(document.documentElement).not.toHaveClass('dark')
    expect(root).toHaveAttribute('data-minis-theme', 'light')
    expect(portal).toHaveAttribute('data-minis-theme', 'light')
    expect(document.documentElement).toHaveAttribute('data-minis-theme', 'light')
  })

  it('omits a whitespace theme background on root and portal', async () => {
    const bridge = createMockBridge({ platform: 'browser', colorScheme: 'light' })

    render(
      <MinisProvider colorScheme="light" theme={{ background: '   ' }} unibridge={{ bridge }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    const root = document.querySelector('[data-minis-root]') as HTMLElement
    const portal = document.querySelector('[data-minis-portal-root]') as HTMLElement
    expect(root.style.getPropertyValue('--minis-override-background')).toBe('')
    expect(portal.style.getPropertyValue('--minis-override-background')).toBe('')
  })

  it('clears accent overrides from root and portal when accent becomes undefined', async () => {
    const bridge = createMockBridge({ platform: 'browser', colorScheme: 'light' })

    const { rerender } = render(
      <MinisProvider colorScheme="light" accent="#7c3aed" unibridge={{ bridge }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    const root = document.querySelector('[data-minis-root]') as HTMLElement
    const portal = document.querySelector('[data-minis-portal-root]') as HTMLElement
    expect(root.style.getPropertyValue('--minis-override-primary')).toBe('#7c3aed')
    expect(portal.style.getPropertyValue('--minis-override-ring')).toBe('#7c3aed')

    rerender(
      <MinisProvider colorScheme="light" accent={undefined} unibridge={{ bridge }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    for (const node of [root, portal]) {
      expect(node.style.getPropertyValue('--minis-override-primary')).toBe('')
      expect(node.style.getPropertyValue('--minis-override-accent')).toBe('')
      expect(node.style.getPropertyValue('--minis-override-link')).toBe('')
      expect(node.style.getPropertyValue('--minis-override-ring')).toBe('')
    }
  })

  it('exposes the same mode and colorScheme inside MinisPortal', async () => {
    const bridge = createMockBridge({ platform: 'telegram', colorScheme: 'dark' })

    render(
      <MinisProvider colorScheme="auto" unibridge={{ bridge }}>
        <ThemeInspector testId="outside" />
        <MinisPortal>
          <ThemeInspector testId="inside-portal" />
        </MinisPortal>
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    const outside = screen.getByTestId('outside')
    const inside = screen.getByTestId('inside-portal')
    expect(inside).toHaveAttribute('data-mode', outside.getAttribute('data-mode'))
    expect(inside).toHaveAttribute('data-scheme', outside.getAttribute('data-scheme'))
  })

  it('leaves host palette and safe-area CSS vars unset when cssVars flags are false', async () => {
    const bridge = createMockBridge({
      platform: 'telegram',
      colorScheme: 'dark',
      themeColors: { background: '#17212b' },
    })

    render(
      <MinisProvider
        colorScheme="dark"
        unibridge={{
          bridge,
          theme: { cssVars: false },
          safeArea: { cssVars: false },
        }}
      >
        <ThemeInspector />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    expect(document.documentElement.style.getPropertyValue('--ub-theme-background')).toBe('')
    expect(document.documentElement.style.getPropertyValue('--ub-safe-top')).toBe('')
  })

  it('updates hostColors and --ub-theme-background when theme.colors() changes', async () => {
    const theme = createMutableThemeFeature('dark', { background: '#111111' })
    const bridge = createMockBridge({
      platform: 'telegram',
      colorScheme: 'dark',
      features: { theme },
    })

    render(
      <MinisProvider colorScheme="auto" unibridge={{ bridge }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    expect(screen.getByTestId('inspector')).toHaveAttribute('data-host-bg', '#111111')
    expect(document.documentElement.style.getPropertyValue('--ub-theme-background')).toBe('#111111')
    expect(
      (document.querySelector('[data-minis-root]') as HTMLElement).style.getPropertyValue(
        '--minis-override-background',
      ),
    ).toBe('')

    await act(async () => {
      theme.setColors({ background: '#222222' })
    })

    expect(screen.getByTestId('inspector')).toHaveAttribute('data-host-bg', '#222222')
    expect(document.documentElement.style.getPropertyValue('--ub-theme-background')).toBe('#222222')
    expect(
      (document.querySelector('[data-minis-root]') as HTMLElement).style.getPropertyValue(
        '--minis-override-background',
      ),
    ).toBe('')
  })

  it('keeps hostColors undefined when the host theme has no palette', async () => {
    const bridge = createMockBridge({ platform: 'browser', colorScheme: 'light' })

    render(
      <MinisProvider colorScheme="auto" unibridge={{ bridge }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    expect(screen.getByTestId('inspector')).toHaveAttribute('data-has-host', 'no')
  })

  it('keeps className p-4 together with dark on the Minis root', async () => {
    const bridge = createMockBridge({ platform: 'browser', colorScheme: 'light' })

    render(
      <MinisProvider colorScheme="dark" className="p-4" unibridge={{ bridge }}>
        <ThemeInspector />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    const root = document.querySelector('[data-minis-root]') as HTMLElement
    expect(root).toHaveClass('dark')
    expect(root).toHaveClass('p-4')
  })

  it('propagates accent and Telegram ThemeParams overrides to both root and portal container', async () => {
    const bridge = createMockBridge({ platform: 'telegram', colorScheme: 'dark' })
    const tgOverrides = fromTelegramThemeParams({
      bg_color: '#17212b',
      button_color: '#5288c1',
      button_text_color: '#ffffff',
    })

    render(
      <MinisProvider colorScheme="dark" accent="#8b5cf6" theme={tgOverrides} unibridge={{ bridge }}>
        <div data-testid="child">Inside root</div>
        <MinisPortal>
          <div data-testid="portaled">Inside portal</div>
        </MinisPortal>
        <MinisFloatingPortal>
          <div data-testid="floating-portaled">Inside floating portal</div>
        </MinisFloatingPortal>
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    const minisRoot = document.querySelector('[data-minis-root]') as HTMLElement
    const portalRoot = document.querySelector('[data-minis-portal-root]') as HTMLElement

    expect(minisRoot).not.toBeNull()
    expect(portalRoot).not.toBeNull()

    // Explicit `theme.primary` (#5288c1) overrides `accent` (#8b5cf6), while `accent` fills `--minis-override-accent`.
    expect(minisRoot.style.getPropertyValue('--minis-override-primary')).toBe('#5288c1')
    expect(minisRoot.style.getPropertyValue('--minis-override-accent')).toBe('#8b5cf6')
    expect(minisRoot.style.getPropertyValue('--minis-override-background')).toBe('#17212b')

    expect(portalRoot).toHaveAttribute('data-minis-theme', 'dark')
    expect(portalRoot.style.getPropertyValue('--minis-override-primary')).toBe('#5288c1')
    expect(portalRoot.style.getPropertyValue('--minis-override-accent')).toBe('#8b5cf6')
    expect(portalRoot.style.getPropertyValue('--minis-override-background')).toBe('#17212b')

    expect(portalRoot).toContainElement(screen.getByTestId('portaled'))
    expect(portalRoot).toContainElement(screen.getByTestId('floating-portaled'))
  })

  it('isolates nested MinisProvider theme and accent overrides without mutating documentElement', async () => {
    const bridge = createMockBridge({ platform: 'browser', colorScheme: 'light' })

    render(
      <MinisProvider colorScheme="light" accent="#2563eb" unibridge={{ bridge }}>
        <MinisProvider colorScheme="dark" accent="#e11d48">
          <div data-testid="nested-child">Nested</div>
        </MinisProvider>
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    expect(document.documentElement).toHaveAttribute('data-minis-theme', 'light')
    expect(document.documentElement.style.getPropertyValue('--minis-override-primary')).toBe('#2563eb')

    const roots = document.querySelectorAll('[data-minis-root]')
    expect(roots).toHaveLength(2)
    expect(roots[1]).toHaveAttribute('data-minis-theme', 'dark')
    expect((roots[1] as HTMLElement).style.getPropertyValue('--minis-override-primary')).toBe('#e11d48')
  })
})
