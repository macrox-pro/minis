import { createMockBridge } from '@unibridge/core/mock'
import { UnibridgeProvider } from '@unibridge/react'
import { act, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { MinisFloatingPortal, MinisPortal, MinisProvider, fromTelegramThemeParams, useMinisTheme } from './index'

function ThemeInspector() {
  const theme = useMinisTheme()
  return (
    <div data-testid="inspector" data-scheme={theme.colorScheme} data-mode={theme.mode}>
      {theme.colorScheme}
    </div>
  )
}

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
    expect(document.documentElement).toHaveAttribute('data-minis-theme', 'dark')
    expect(document.documentElement).toHaveClass('dark')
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
