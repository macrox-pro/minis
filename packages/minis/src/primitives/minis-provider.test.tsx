import { act, cleanup, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { MinisFloatingPortal, MinisPortal, MinisProvider, fromTelegramThemeParams, useMinisTheme } from './index'

function ThemeInspector({ testId = 'inspector' }: { testId?: string }) {
  const theme = useMinisTheme()
  return (
    <div data-testid={testId} data-scheme={theme.colorScheme} data-mode={theme.mode}>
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

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  document.documentElement.removeAttribute('data-minis-theme')
  document.documentElement.classList.remove('dark')
  for (const name of [
    '--minis-override-primary',
    '--minis-override-accent',
    '--minis-override-link',
    '--minis-override-ring',
    '--minis-override-background',
  ]) {
    document.documentElement.style.removeProperty(name)
  }
})

describe('MinisProvider and MinisPortal', () => {
  it('resolves auto from matchMedia, follows live changes, and defaults to light without matchMedia', async () => {
    const stub = createMatchMediaStub(false)
    stub.install()

    const view = render(
      <MinisProvider colorScheme="auto">
        <ThemeInspector />
      </MinisProvider>,
    )

    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'light')
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-mode', 'auto')

    await act(async () => {
      stub.media.setMatches(true)
    })
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'dark')
    expect(document.documentElement).toHaveClass('dark')

    view.unmount()
    vi.stubGlobal('matchMedia', undefined)
    render(
      <MinisProvider colorScheme="auto">
        <ThemeInspector />
      </MinisProvider>,
    )
    expect(screen.getByTestId('inspector')).toHaveAttribute('data-scheme', 'light')
  })

  it('keeps explicit light and dark modes independent of matchMedia', () => {
    createMatchMediaStub(true).install()
    render(
      <MinisProvider colorScheme="light">
        <ThemeInspector testId="light" />
      </MinisProvider>,
    )
    expect(screen.getByTestId('light')).toHaveAttribute('data-scheme', 'light')
    expect(screen.getByTestId('light')).toHaveAttribute('data-mode', 'light')

    vi.stubGlobal('matchMedia', undefined)
    render(
      <MinisProvider colorScheme="dark">
        <ThemeInspector testId="dark" />
      </MinisProvider>,
    )
    expect(screen.getByTestId('dark')).toHaveAttribute('data-scheme', 'dark')
    expect(screen.getByTestId('dark')).toHaveAttribute('data-mode', 'dark')
  })

  it('syncs root, portal, and document surfaces, then restores them on unmount', () => {
    const { rerender, unmount } = render(
      <MinisProvider colorScheme="dark" accent="#7c3aed">
        <ThemeInspector />
        <MinisPortal>
          <div data-testid="portaled">Portal</div>
        </MinisPortal>
        <MinisFloatingPortal>
          <div data-testid="floating-portaled">Floating portal</div>
        </MinisFloatingPortal>
      </MinisProvider>,
    )

    const root = document.querySelector('[data-minis-root]') as HTMLElement
    const portal = document.querySelector('[data-minis-portal-root]') as HTMLElement
    for (const surface of [root, portal, document.documentElement]) {
      expect(surface).toHaveAttribute('data-minis-theme', 'dark')
      expect(surface).toHaveClass('dark')
    }
    expect(root.style.getPropertyValue('--minis-override-primary')).toBe('#7c3aed')
    expect(portal.style.getPropertyValue('--minis-override-ring')).toBe('#7c3aed')
    expect(portal).toContainElement(screen.getByTestId('portaled'))
    expect(portal).toContainElement(screen.getByTestId('floating-portaled'))

    rerender(
      <MinisProvider colorScheme="light">
        <ThemeInspector />
        <MinisPortal>
          <div data-testid="portaled">Portal</div>
        </MinisPortal>
        <MinisFloatingPortal>
          <div data-testid="floating-portaled">Floating portal</div>
        </MinisFloatingPortal>
      </MinisProvider>,
    )
    for (const surface of [root, portal, document.documentElement]) {
      expect(surface).toHaveAttribute('data-minis-theme', 'light')
      expect(surface).not.toHaveClass('dark')
    }
    for (const surface of [root, portal]) {
      expect(surface.style.getPropertyValue('--minis-override-primary')).toBe('')
      expect(surface.style.getPropertyValue('--minis-override-accent')).toBe('')
      expect(surface.style.getPropertyValue('--minis-override-link')).toBe('')
      expect(surface.style.getPropertyValue('--minis-override-ring')).toBe('')
    }

    unmount()
    expect(document.documentElement).not.toHaveAttribute('data-minis-theme')
    expect(document.documentElement).not.toHaveClass('dark')
    expect(document.documentElement.style.getPropertyValue('--minis-override-primary')).toBe('')
    expect(document.querySelector('[data-minis-portal-root]')).toBeNull()
  })

  it('applies theme over Telegram ThemeParams and accent shorthand while omitting empty values', () => {
    const tgOverrides = fromTelegramThemeParams({
      bg_color: '#17212b',
      button_color: '#5288c1',
    })
    const { rerender } = render(
      <MinisProvider
        colorScheme="light"
        accent="#8b5cf6"
        theme={{ ...tgOverrides, background: '   ', success: '#15803d' }}
        className="p-4"
      >
        <ThemeInspector />
      </MinisProvider>,
    )
    const root = document.querySelector('[data-minis-root]') as HTMLElement
    const portal = document.querySelector('[data-minis-portal-root]') as HTMLElement
    expect(root).toHaveClass('p-4')
    expect(root.style.getPropertyValue('--minis-override-primary')).toBe('#5288c1')
    expect(root.style.getPropertyValue('--minis-override-accent')).toBe('#8b5cf6')
    expect(root.style.getPropertyValue('--minis-override-background')).toBe('')
    expect(root.style.getPropertyValue('--minis-override-success')).toBe('#15803d')
    expect(portal.style.getPropertyValue('--minis-override-background')).toBe('')

    rerender(
      <MinisProvider colorScheme="light" accent="   ">
        <ThemeInspector />
      </MinisProvider>,
    )
    expect(root.style.getPropertyValue('--minis-override-primary')).toBe('')
    expect(portal.style.getPropertyValue('--minis-override-success')).toBe('')
  })

  it('isolates nested providers and syncs document only for the outermost one', () => {
    const { rerender } = render(
      <MinisProvider colorScheme="light" accent="#2563eb" theme={{ background: '#111111' }}>
        <MinisPortal>
          <div data-testid="outer-portaled">Outer portal</div>
        </MinisPortal>
        <MinisProvider colorScheme="dark" accent="#e11d48">
          <div data-testid="nested-child">Nested</div>
          <MinisPortal>
            <div data-testid="nested-portaled">Nested portal</div>
          </MinisPortal>
        </MinisProvider>
      </MinisProvider>,
    )

    expect(document.documentElement).toHaveAttribute('data-minis-theme', 'light')
    expect(document.documentElement.style.getPropertyValue('--minis-override-primary')).toBe('#2563eb')
    expect(document.documentElement.style.getPropertyValue('--minis-override-background')).toBe('#111111')
    const roots = document.querySelectorAll('[data-minis-root]')
    expect(roots).toHaveLength(2)
    expect(roots[1]).toHaveAttribute('data-minis-theme', 'dark')
    expect((roots[1] as HTMLElement).style.getPropertyValue('--minis-override-primary')).toBe('#e11d48')
    const outerPortal = screen.getByTestId('outer-portaled').closest('[data-minis-portal-root]') as HTMLElement
    const nestedPortal = screen.getByTestId('nested-portaled').closest('[data-minis-portal-root]') as HTMLElement
    expect(outerPortal).toHaveAttribute('data-minis-theme', 'light')
    expect(nestedPortal).toHaveAttribute('data-minis-theme', 'dark')
    expect(nestedPortal.style.getPropertyValue('--minis-override-primary')).toBe('#e11d48')

    rerender(
      <MinisProvider colorScheme="dark" syncDocumentTheme={false}>
        <ThemeInspector />
      </MinisProvider>,
    )
    expect(document.documentElement).not.toHaveAttribute('data-minis-theme')
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('restores pre-existing document overrides and priorities on change and unmount', () => {
    const style = document.documentElement.style
    const key = '--minis-override-primary'
    style.setProperty(key, 'tomato', 'important')
    try {
      const { rerender, unmount } = render(<MinisProvider accent="navy" />)
      expect(style.getPropertyValue(key)).toBe('navy')
      rerender(<MinisProvider />)
      expect(style.getPropertyValue(key)).toBe('tomato')
      rerender(<MinisProvider accent="teal" />)
      unmount()
      expect(style.getPropertyValue(key)).toBe('tomato')
      expect(style.getPropertyPriority(key)).toBe('important')
    } finally {
      style.removeProperty(key)
    }
  })

  it('renders via renderToString with light scheme and without a portal root', () => {
    const html = renderToString(
      <MinisProvider colorScheme="auto">
        <ThemeInspector />
      </MinisProvider>,
    )
    expect(html).toContain('data-minis-theme="light"')
    expect(html).not.toContain('data-minis-portal-root')
  })

  it('throws when useMinisTheme is called outside MinisProvider', () => {
    expect(() => renderToString(<ThemeInspector />)).toThrow('useMinisTheme must be used inside <MinisProvider>')
  })

  it('keeps a single portal root and documentElement theme under StrictMode', () => {
    render(
      <StrictMode>
        <MinisProvider colorScheme="dark">
          <ThemeInspector />
        </MinisProvider>
      </StrictMode>,
    )
    expect(document.querySelectorAll('[data-minis-portal-root]')).toHaveLength(1)
    expect(document.documentElement).toHaveAttribute('data-minis-theme', 'dark')
  })
})
