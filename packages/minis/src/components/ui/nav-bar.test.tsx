import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { BackState, Bridge, Controls } from '@unibridge/core'
import { createMockBridge } from '@unibridge/core/mock'
import { ControlsContext, UnibridgeProvider, useBackButton } from '@unibridge/react'
import { act, fireEvent, render, within } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NavBar as RootNavBar, navBarVariants as rootNavBarVariants } from '@macrox-pro/minis'

import { MinisBackButtonBridge } from '../../navigation'
import { fixedBarVariants } from './fixed-bar'
import { NavBar, navBarVariants } from './nav-bar'
import type { NavBarBackPolicy } from './nav-bar'
import { Split } from './split'
import { Subheadline } from './subheadline'

afterEach(() => {
  vi.unstubAllGlobals()
})

function classTokens(className: string): Set<string> {
  return new Set(className.split(/\s+/).filter(Boolean))
}

function expectSlotTokens(className: string, expected: string[]) {
  expect([...classTokens(className)].toSorted()).toEqual([...expected].toSorted())
}

function tabbableControls(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex]')).filter(
    (element) =>
      !element.hasAttribute('disabled') &&
      element.getAttribute('aria-disabled') !== 'true' &&
      element.tabIndex >= 0 &&
      element.closest('[inert]') === null &&
      !element.hidden,
  )
}

/**
 * jsdom has no native Tab focus movement. This test-scoped helper models the
 * browser default action: a Tab keydown on the active element moves focus to
 * the next (or previous) tabbable control in DOM order unless prevented.
 */
function simulateBrowserTabTraversal(root: HTMLElement, shiftKey = false): HTMLElement {
  const tabbables = tabbableControls(root)
  const active =
    document.activeElement instanceof HTMLElement && root.contains(document.activeElement)
      ? document.activeElement
      : null
  const currentIndex = active ? tabbables.indexOf(active) : -1
  const nextIndex = shiftKey
    ? currentIndex <= 0
      ? tabbables.length - 1
      : currentIndex - 1
    : (currentIndex + 1) % tabbables.length
  const next = tabbables[nextIndex]
  if (!next) throw new Error('No tabbable control in container')
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    code: 'Tab',
    bubbles: true,
    cancelable: true,
    shiftKey,
  })
  const allowed = fireEvent(active ?? root, event)
  if (allowed) next.focus()
  return next
}

async function connectBridge(bridge: Bridge) {
  await act(async () => {
    await bridge.connect()
  })
}

function ProviderBackFallback({ press }: BackState) {
  return (
    <button type="button" aria-label="Back" data-testid="provider-fallback" onClick={press}>
      Provider back
    </button>
  )
}

function OverlayBack({ onClose }: { onClose: () => void }) {
  useBackButton(onClose)
  return <span data-testid="overlay-back" />
}

function createFakeBackControls(initial: { mode: BackState['mode']; visible: boolean }) {
  const press = vi.fn()
  let snapshot: BackState = { ...initial, press }
  const listeners = new Set<() => void>()
  let slotCount = 0
  const emit = () => {
    for (const listener of listeners) listener()
  }
  const acquire = vi.fn()
  const controls = {
    backButton: {
      acquire,
      getSnapshot: () => snapshot,
      subscribe: (listener: () => void) => {
        listeners.add(listener)
        return () => {
          listeners.delete(listener)
        }
      },
      registerSlot: () => {
        slotCount += 1
        return () => {
          slotCount -= 1
        }
      },
      hasActiveSlot: () => slotCount > 0,
    },
  } as unknown as Controls
  const update = (next: Partial<Pick<BackState, 'mode' | 'visible'>>) => {
    snapshot = { ...snapshot, ...next }
    emit()
  }
  return { controls, update, acquire, press, getSlotCount: () => slotCount }
}

describe('NavBar', () => {
  it('T1: composes FixedBar at the top with fixed bar and recipe base classes, ref, and native props', () => {
    const ref = createRef<HTMLDivElement>()
    const view = render(
      <NavBar ref={ref} id="page-bar" data-testid="page-bar" className="text-muted-foreground" title="Title" />,
    )
    const root = view.getByTestId('page-bar')
    const slots = navBarVariants()
    const expected = fixedBarVariants({
      side: 'top',
      position: 'sticky',
      filled: true,
      className: slots.base({ className: 'text-muted-foreground' }),
    })

    expect(root.tagName).toBe('DIV')
    expect(root).toHaveAttribute('data-slot', 'nav-bar')
    expect(root).not.toHaveAttribute('data-slot', 'fixed-bar')
    expect(root.className).toBe(expected)
    expect(ref.current).toBe(root)
    expect(root).toHaveAttribute('id', 'page-bar')
    expect(classTokens(root.className).has('sticky')).toBe(true)
    expect(classTokens(root.className).has('top-0')).toBe(true)
    expect(classTokens(root.className).has('pt-safe-top')).toBe(true)
    expect(classTokens(root.className).has('bg-header')).toBe(true)
    expect(classTokens(root.className).has('border-b')).toBe(true)
    expect(classTokens(root.className).has('shadow-bar')).toBe(true)
    expect(classTokens(root.className).has('pl-safe-left')).toBe(true)
    expect(classTokens(root.className).has('pr-safe-right')).toBe(true)
    expect([...classTokens(root.className)].some((token) => token.startsWith('rounded-'))).toBe(false)

    const fixedView = render(<NavBar position="fixed" filled={false} title="Fixed" />)
    const fixedRoot = fixedView.container.querySelector('[data-slot="nav-bar"]') as HTMLElement
    expect(classTokens(fixedRoot.className).has('fixed')).toBe(true)
    expect(classTokens(fixedRoot.className).has('pt-safe-top')).toBe(true)
    expect(classTokens(fixedRoot.className).has('bg-transparent')).toBe(true)
    expect(classTokens(fixedRoot.className).has('bg-header')).toBe(false)
    expect(classTokens(fixedRoot.className).has('border-b')).toBe(false)
    expect(classTokens(fixedRoot.className).has('shadow-bar')).toBe(false)
  })

  it('T2: keeps every navBarVariants slot key non-empty with the approved literal utilities', () => {
    const slots = navBarVariants()
    expectSlotTokens(slots.base(), ['pl-safe-left', 'pr-safe-right'])
    expectSlotTokens(slots.row(), [
      'flex',
      'min-h-control-lg',
      'items-center',
      'gap-space-2',
      'px-space-3',
      'py-space-2',
      'md:gap-space-3',
      'md:px-space-4',
    ])
    expectSlotTokens(slots.leading(), ['flex', 'shrink-0', 'items-center', 'gap-space-2'])
    expectSlotTokens(slots.title(), ['min-w-0', 'flex-1', 'truncate'])
    expectSlotTokens(slots.actions(), ['flex', 'shrink-0', 'items-center', 'gap-space-2'])
    expectSlotTokens(slots.back(), ['shrink-0'])

    for (const key of ['base', 'row', 'leading', 'title', 'actions', 'back'] as const) {
      expect(typeof slots[key]).toBe('function')
      expect(slots[key]().length).toBeGreaterThan(0)
    }
  })

  it('T3: renders leading, title, and actions in order only when provided', () => {
    const view = render(
      <NavBar
        back="never"
        leading={<span data-testid="lead">Lead</span>}
        title={<h2>Heading</h2>}
        actions={<button type="button">Action</button>}
      />,
    )
    const row = view.container.querySelector('[data-slot="nav-bar-row"]') as HTMLElement
    const slots = navBarVariants()

    expect(Array.from(row.children).map((child) => child.getAttribute('data-slot'))).toEqual([
      'nav-bar-leading',
      'nav-bar-title',
      'nav-bar-actions',
    ])
    expectSlotTokens(row.className, [
      'flex',
      'min-h-control-lg',
      'items-center',
      'gap-space-2',
      'px-space-3',
      'py-space-2',
      'md:gap-space-3',
      'md:px-space-4',
    ])
    const leading = row.querySelector('[data-slot="nav-bar-leading"]') as HTMLElement
    const title = row.querySelector('[data-slot="nav-bar-title"]') as HTMLElement
    const actions = row.querySelector('[data-slot="nav-bar-actions"]') as HTMLElement
    expectSlotTokens(leading.className, ['flex', 'shrink-0', 'items-center', 'gap-space-2'])
    expectSlotTokens(title.className, ['min-w-0', 'flex-1', 'truncate'])
    expectSlotTokens(actions.className, ['flex', 'shrink-0', 'items-center', 'gap-space-2'])
    expect(within(leading).getByTestId('lead')).toBeInTheDocument()
    expect(within(title).getByRole('heading', { name: 'Heading' })).toBeInTheDocument()
    expect(within(actions).getByRole('button', { name: 'Action' })).toBeInTheDocument()
    expect(title.className).toBe(slots.title())

    const onlyTitle = render(<NavBar title="Only title" />)
    expect(onlyTitle.container.querySelector('[data-slot="nav-bar-leading"]')).toBeNull()
    expect(onlyTitle.container.querySelector('[data-slot="nav-bar-actions"]')).toBeNull()
    expect(onlyTitle.container.querySelector('[data-slot="nav-bar-title"]')).toHaveTextContent('Only title')

    const empty = render(<NavBar />)
    expect(empty.container.querySelector('[data-slot="nav-bar-row"]')).not.toBeNull()
    expect(empty.container.querySelector('[data-slot="nav-bar-leading"]')).toBeNull()
    expect(empty.container.querySelector('[data-slot="nav-bar-title"]')).toBeNull()
    expect(empty.container.querySelector('[data-slot="nav-bar-actions"]')).toBeNull()

    const leadingOnly = render(<NavBar back="never" leading={<span>Lead only</span>} />)
    expect(leadingOnly.container.querySelector('[data-slot="nav-bar-leading"]')).toHaveTextContent('Lead only')
    expect(leadingOnly.container.querySelector('[data-slot="nav-bar-title"]')).toBeNull()

    const falsyTitle = render(<NavBar title={0} />)
    expect(falsyTitle.container.querySelector('[data-slot="nav-bar-title"]')).toHaveTextContent('0')
  })

  it('T4: back="never" renders no in-app back and does not suppress provider fallbacks', async () => {
    const bridge = createMockBridge({ platform: 'browser' })
    const back = vi.fn()
    const view = render(
      <UnibridgeProvider
        bridge={bridge}
        autoConnect={false}
        controls={{ eagerFallback: true }}
        fallbacks={{ backButton: ProviderBackFallback }}
      >
        <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back }} />
        <NavBar back="never" backLabel="Custom back" title="Never" />
      </UnibridgeProvider>,
    )
    await connectBridge(bridge)

    const bar = view.container.querySelector('[data-slot="nav-bar"]') as HTMLElement
    expect(within(view.container).queryByRole('button', { name: 'Custom back' })).toBeNull()
    expect(within(bar).queryByRole('button')).toBeNull()
    expect(view.container.querySelector('[data-slot="nav-bar-back"]')).toBeNull()
    expect(within(view.container).getByTestId('provider-fallback')).toBeInTheDocument()
    expect(within(view.container).getByText('Never')).toBeInTheDocument()

    const telegram = createMockBridge({ platform: 'telegram' })
    const nativeView = render(
      <UnibridgeProvider bridge={telegram} autoConnect={false}>
        <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back }} />
        <NavBar back="never" title="Native never" />
      </UnibridgeProvider>,
    )
    await connectBridge(telegram)
    expect(nativeView.container.querySelector('[data-slot="nav-bar-back"]')).toBeNull()
    expect(within(nativeView.container).getByText('Native never')).toBeInTheDocument()

    const pending = createMockBridge({ platform: 'telegram' })
    const pendingView = render(
      <UnibridgeProvider bridge={pending} autoConnect={false}>
        <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back }} />
        <NavBar back="never" title="Pending never" />
      </UnibridgeProvider>,
    )
    expect(pendingView.container.querySelector('[data-slot="nav-bar-back"]')).toBeNull()
    expect(within(pendingView.container).getByText('Pending never')).toBeInTheDocument()
  })

  it('T5: back="auto" renders no in-app back on Telegram native', async () => {
    const bridge = createMockBridge({ platform: 'telegram' })
    const back = vi.fn()
    const view = render(
      <UnibridgeProvider bridge={bridge} autoConnect={false} fallbacks={{ backButton: ProviderBackFallback }}>
        <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back }} />
        <NavBar title="Details" />
      </UnibridgeProvider>,
    )
    await connectBridge(bridge)

    expect(view.container.querySelector('[data-slot="nav-bar-back"]')).toBeNull()
    expect(within(view.container).queryByRole('button', { name: 'Back' })).toBeNull()
    expect(within(view.container).queryByTestId('provider-fallback')).toBeNull()
    expect(within(view.container).getByText('Details')).toBeInTheDocument()
  })

  it('T6: back="auto" on fallback renders one back in order and drives the router handler', async () => {
    const bridge = createMockBridge({ platform: 'browser' })
    const back = vi.fn()
    const adapter = { canGoBack: true, pathname: '/details', back }
    const tree = (backLabel?: string) => (
      <UnibridgeProvider bridge={bridge} autoConnect={false} controls={{ eagerFallback: true }}>
        <MinisBackButtonBridge adapter={adapter} />
        <NavBar
          backLabel={backLabel}
          leading={<span data-testid="leading-node">Lead</span>}
          title={<h2>Details</h2>}
          actions={
            <button type="button" aria-label="More">
              More
            </button>
          }
        />
      </UnibridgeProvider>
    )
    const view = render(tree())
    await connectBridge(bridge)

    const buttons = within(view.container).getAllByRole('button', { name: 'Back' })
    expect(buttons).toHaveLength(1)
    const backButton = buttons[0] as HTMLButtonElement
    expect(backButton).toHaveAttribute('data-slot', 'nav-bar-back')
    expect(backButton).toHaveAttribute('type', 'button')
    expect(classTokens(backButton.className).has('size-control-md')).toBe(true)
    expect(classTokens(backButton.className).has('rounded-control')).toBe(true)
    const svg = backButton.querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(classTokens(backButton.className).has('[&_svg]:size-icon-md')).toBe(true)

    const row = view.container.querySelector('[data-slot="nav-bar-row"]') as HTMLElement
    expect(Array.from(row.children).map((child) => child.getAttribute('data-slot'))).toEqual([
      'nav-bar-leading',
      'nav-bar-title',
      'nav-bar-actions',
    ])
    const leading = row.querySelector('[data-slot="nav-bar-leading"]') as HTMLElement
    expect(
      Array.from(leading.children).map((child) => child.getAttribute('data-slot') ?? child.getAttribute('data-testid')),
    ).toEqual(['nav-bar-back', 'leading-node'])
    const title = row.querySelector('[data-slot="nav-bar-title"]') as HTMLElement
    const actions = row.querySelector('[data-slot="nav-bar-actions"]') as HTMLElement
    expect(leading.contains(backButton)).toBe(true)
    expect(backButton.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(leading.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(title.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    fireEvent.click(backButton)
    expect(back).toHaveBeenCalledTimes(1)

    view.rerender(tree('Back to list'))
    expect(within(view.container).getAllByRole('button', { name: 'Back to list' })).toHaveLength(1)
    expect(within(view.container).queryByRole('button', { name: 'Back' })).toBeNull()
    fireEvent.click(within(view.container).getByRole('button', { name: 'Back to list' }))
    expect(back).toHaveBeenCalledTimes(2)
  })

  it('T7: back="auto" fallback inactive or bridge disabled renders no in-app back', async () => {
    const bridge = createMockBridge({ platform: 'browser' })
    const back = vi.fn()
    const view = render(
      <UnibridgeProvider bridge={bridge} autoConnect={false} controls={{ eagerFallback: true }}>
        <MinisBackButtonBridge adapter={{ canGoBack: false, pathname: '/', back }} />
        <NavBar title="Root" />
      </UnibridgeProvider>,
    )
    await connectBridge(bridge)
    expect(view.container.querySelector('[data-slot="nav-bar-back"]')).toBeNull()

    const disabledBridge = createMockBridge({ platform: 'browser' })
    const disabledView = render(
      <UnibridgeProvider bridge={disabledBridge} autoConnect={false} controls={{ eagerFallback: true }}>
        <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back }} enabled={false} />
        <NavBar title="Disabled" />
      </UnibridgeProvider>,
    )
    await connectBridge(disabledBridge)
    expect(disabledView.container.querySelector('[data-slot="nav-bar-back"]')).toBeNull()
  })

  it('T8: back="always" renders exactly one in-app back in fallback and native modes', async () => {
    const fallbackBridge = createMockBridge({ platform: 'browser' })
    const fallbackBack = vi.fn()
    const fallbackView = render(
      <UnibridgeProvider
        bridge={fallbackBridge}
        autoConnect={false}
        controls={{ eagerFallback: true }}
        fallbacks={{ backButton: ProviderBackFallback }}
      >
        <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/fallback', back: fallbackBack }} />
        <NavBar back="always" title="Fallback" />
      </UnibridgeProvider>,
    )
    await connectBridge(fallbackBridge)
    const fallbackButtons = within(fallbackView.container).getAllByRole('button', { name: 'Back' })
    expect(fallbackButtons).toHaveLength(1)
    expect(fallbackButtons[0]).toHaveAttribute('data-slot', 'nav-bar-back')
    expect(within(fallbackView.container).queryByTestId('provider-fallback')).toBeNull()
    fireEvent.click(fallbackButtons[0] as HTMLElement)
    expect(fallbackBack).toHaveBeenCalledTimes(1)

    const nativeBridge = createMockBridge({ platform: 'telegram' })
    const nativeBack = vi.fn()
    const nativeView = render(
      <UnibridgeProvider bridge={nativeBridge} autoConnect={false} fallbacks={{ backButton: ProviderBackFallback }}>
        <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/native', back: nativeBack }} />
        <NavBar back="always" title="Native" />
      </UnibridgeProvider>,
    )
    await connectBridge(nativeBridge)
    const nativeButtons = within(nativeView.container).getAllByRole('button', { name: 'Back' })
    expect(nativeButtons).toHaveLength(1)
    expect(nativeButtons[0]).toHaveAttribute('data-slot', 'nav-bar-back')
    fireEvent.click(nativeButtons[0] as HTMLElement)
    expect(nativeBack).toHaveBeenCalledTimes(1)

    const inactiveBridge = createMockBridge({ platform: 'telegram' })
    const inactiveView = render(
      <UnibridgeProvider bridge={inactiveBridge} autoConnect={false}>
        <MinisBackButtonBridge adapter={{ canGoBack: false, pathname: '/', back: nativeBack }} />
        <NavBar back="always" title="Inactive" />
      </UnibridgeProvider>,
    )
    await connectBridge(inactiveBridge)
    expect(within(inactiveView.container).queryByRole('button', { name: 'Back' })).toBeNull()
  })

  it('T8: back="always" keeps exactly one back across mode switches and never acquires', () => {
    const fake = createFakeBackControls({ mode: 'fallback', visible: true })
    const view = render(
      <ControlsContext value={fake.controls}>
        <NavBar back="always" title="Switching" />
      </ControlsContext>,
    )
    const fallbackButtons = view.getAllByRole('button', { name: 'Back' })
    expect(fallbackButtons).toHaveLength(1)
    expect(fake.getSlotCount()).toBe(1)
    fireEvent.click(fallbackButtons[0] as HTMLElement)
    expect(fake.press).toHaveBeenCalledTimes(1)

    act(() => fake.update({ mode: 'native' }))
    const nativeButtons = view.getAllByRole('button', { name: 'Back' })
    expect(nativeButtons).toHaveLength(1)
    expect(fake.getSlotCount()).toBe(0)
    fireEvent.click(nativeButtons[0] as HTMLElement)
    expect(fake.press).toHaveBeenCalledTimes(2)

    act(() => fake.update({ mode: 'fallback' }))
    expect(view.getAllByRole('button', { name: 'Back' })).toHaveLength(1)
    expect(fake.getSlotCount()).toBe(1)
    expect(fake.acquire).not.toHaveBeenCalled()
  })

  it('T9: a mounted NavBar back slot suppresses provider fallback duplicates', async () => {
    for (const policy of ['auto', 'always'] as const) {
      const bridge = createMockBridge({ platform: 'browser' })
      const back = vi.fn()
      const view = render(
        <UnibridgeProvider
          bridge={bridge}
          autoConnect={false}
          controls={{ eagerFallback: true }}
          fallbacks={{ backButton: ProviderBackFallback }}
        >
          <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back }} />
          <NavBar back={policy} title="No duplicate" />
        </UnibridgeProvider>,
      )
      await connectBridge(bridge)
      expect(within(view.container).getAllByRole('button', { name: 'Back' })).toHaveLength(1)
      expect(within(view.container).queryByTestId('provider-fallback')).toBeNull()
      view.unmount()
    }

    const bareBridge = createMockBridge({ platform: 'browser' })
    const bareView = render(
      <UnibridgeProvider
        bridge={bareBridge}
        autoConnect={false}
        controls={{ eagerFallback: true }}
        fallbacks={{ backButton: ProviderBackFallback }}
      >
        <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back: vi.fn() }} />
      </UnibridgeProvider>,
    )
    await connectBridge(bareBridge)
    expect(within(bareView.container).getByTestId('provider-fallback')).toBeInTheDocument()
  })

  it('T10: pressing the NavBar back invokes the top LIFO overlay before router back', async () => {
    const bridge = createMockBridge({ platform: 'browser' })
    const routerBack = vi.fn()
    const closeOverlay = vi.fn()
    const adapter = { canGoBack: true, pathname: '/details', back: routerBack }
    const tree = (overlayOpen: boolean) => (
      <UnibridgeProvider bridge={bridge} autoConnect={false} controls={{ eagerFallback: true }}>
        <MinisBackButtonBridge adapter={adapter} />
        <NavBar back="auto" title="Details" />
        {overlayOpen ? <OverlayBack onClose={closeOverlay} /> : null}
      </UnibridgeProvider>
    )
    const view = render(tree(true))
    await connectBridge(bridge)

    fireEvent.click(within(view.container).getByRole('button', { name: 'Back' }))
    expect(closeOverlay).toHaveBeenCalledTimes(1)
    expect(routerBack).not.toHaveBeenCalled()

    view.rerender(tree(false))
    fireEvent.click(within(view.container).getByRole('button', { name: 'Back' }))
    expect(routerBack).toHaveBeenCalledTimes(1)
    expect(closeOverlay).toHaveBeenCalledTimes(1)
  })

  it('T11: back="auto" appears when a browser bridge reaches fallback and stays absent on native', async () => {
    const browser = createMockBridge({ platform: 'browser' })
    const browserBack = vi.fn()
    const browserView = render(
      <UnibridgeProvider bridge={browser} autoConnect={false}>
        <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back: browserBack }} />
        <NavBar title="Browser" />
      </UnibridgeProvider>,
    )
    expect(within(browserView.container).queryByRole('button', { name: 'Back' })).toBeNull()
    await connectBridge(browser)
    expect(within(browserView.container).getAllByRole('button', { name: 'Back' })).toHaveLength(1)

    const telegram = createMockBridge({ platform: 'telegram' })
    const telegramView = render(
      <UnibridgeProvider bridge={telegram} autoConnect={false}>
        <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back: vi.fn() }} />
        <NavBar title="Telegram" />
      </UnibridgeProvider>,
    )
    expect(within(telegramView.container).queryByRole('button', { name: 'Back' })).toBeNull()
    await connectBridge(telegram)
    expect(within(telegramView.container).queryByRole('button', { name: 'Back' })).toBeNull()
  })

  it('T12: switching policies and unmounting only NavBar releases and restores the ControlSlot', async () => {
    const bridge = createMockBridge({ platform: 'browser' })
    const back = vi.fn()
    const adapter = { canGoBack: true, pathname: '/details', back }
    const tree = ({ policy, mounted }: { policy: NavBarBackPolicy; mounted: boolean }) => (
      <UnibridgeProvider
        bridge={bridge}
        autoConnect={false}
        controls={{ eagerFallback: true }}
        fallbacks={{ backButton: ProviderBackFallback }}
      >
        <MinisBackButtonBridge adapter={adapter} />
        {mounted ? <NavBar back={policy} title="Cleanup" /> : null}
      </UnibridgeProvider>
    )
    const view = render(tree({ policy: 'auto', mounted: true }))
    await connectBridge(bridge)
    expect(within(view.container).getByRole('button', { name: 'Back' })).toHaveAttribute('data-slot', 'nav-bar-back')
    expect(within(view.container).queryByTestId('provider-fallback')).toBeNull()

    view.rerender(tree({ policy: 'never', mounted: true }))
    expect(view.container.querySelector('[data-slot="nav-bar-back"]')).toBeNull()
    expect(within(view.container).getByTestId('provider-fallback')).toBeInTheDocument()

    view.rerender(tree({ policy: 'auto', mounted: true }))
    expect(within(view.container).getAllByRole('button', { name: 'Back' })).toHaveLength(1)
    expect(within(view.container).queryByTestId('provider-fallback')).toBeNull()

    view.rerender(tree({ policy: 'auto', mounted: false }))
    expect(view.container.querySelector('[data-slot="nav-bar"]')).toBeNull()
    expect(view.container.querySelector('[data-slot="nav-bar-back"]')).toBeNull()
    expect(within(view.container).getByTestId('provider-fallback')).toBeInTheDocument()

    view.rerender(tree({ policy: 'always', mounted: true }))
    expect(within(view.container).getAllByRole('button', { name: 'Back' })).toHaveLength(1)
    expect(within(view.container).queryByTestId('provider-fallback')).toBeNull()
    fireEvent.click(within(view.container).getByRole('button', { name: 'Back' }))
    expect(back).toHaveBeenCalledTimes(1)
    view.unmount()
  })

  it('T13: bare renders work for every policy without a provider and without JS width', () => {
    for (const back of ['auto', 'never', 'always'] as const) {
      let view: ReturnType<typeof render> | undefined
      expect(() => {
        view = render(<NavBar back={back} leading={<span>Lead</span>} title="Bare" />)
      }).not.toThrow()
      const rendered = view as ReturnType<typeof render>
      expect(rendered.container.querySelector('[data-slot="nav-bar-back"]')).toBeNull()
      expect(within(rendered.container).getByText('Bare')).toBeInTheDocument()
      expect(within(rendered.container).getByText('Lead')).toBeInTheDocument()
      rendered.unmount()
    }

    vi.stubGlobal('matchMedia', undefined)
    const noMedia = render(<NavBar title="No matchMedia" />)
    expect(within(noMedia.container).getByText('No matchMedia')).toBeInTheDocument()
  })

  it('T14: forwards native props and ARIA to the FixedBar root and keeps the caller heading', () => {
    const onClick = vi.fn()
    const view = render(
      <NavBar
        role="banner"
        aria-label="Page bar"
        aria-labelledby="page-title"
        id="page-bar"
        data-custom="yes"
        data-testid="bar"
        onClick={onClick}
        title={<Subheadline weight="2">Page title</Subheadline>}
        actions={
          <button type="button" aria-label="More">
            More
          </button>
        }
      />,
    )
    const root = view.getByTestId('bar')
    expect(root).toHaveAttribute('role', 'banner')
    expect(root).toHaveAttribute('aria-label', 'Page bar')
    expect(root).toHaveAttribute('aria-labelledby', 'page-title')
    expect(root).toHaveAttribute('id', 'page-bar')
    expect(root).toHaveAttribute('data-custom', 'yes')
    fireEvent.click(root)
    expect(onClick).toHaveBeenCalledTimes(1)

    const heading = within(view.container).getByRole('heading', { name: 'Page title' })
    expect(heading.tagName).toBe('H6')
    expect(heading).toHaveClass('text-size-subheadline-1')
    expect(heading).toHaveClass('leading-subheadline-1')
    expect(heading).toHaveClass('font-weight-2')
    expect(view.container.querySelector('[data-slot="nav-bar-title"]')?.contains(heading)).toBe(true)

    const defaultView = render(<NavBar title="No landmark" />)
    const defaultRoot = defaultView.container.querySelector('[data-slot="nav-bar"]') as HTMLElement
    expect(defaultRoot).not.toHaveAttribute('role')
  })

  it('T15: keeps pt-safe-top on the FixedBar root and row spacing on the inner row', () => {
    const view = render(<NavBar title="Safe" />)
    const root = view.container.querySelector('[data-slot="nav-bar"]') as HTMLElement
    const row = view.container.querySelector('[data-slot="nav-bar-row"]') as HTMLElement
    const rootTokens = classTokens(root.className)
    expect(rootTokens.has('pt-safe-top')).toBe(true)
    expect(rootTokens.has('pl-safe-left')).toBe(true)
    expect(rootTokens.has('pr-safe-right')).toBe(true)
    expect([...rootTokens].some((token) => /^(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr)-space-/.test(token))).toBe(
      false,
    )
    expect(rootTokens.has('gap-space-2')).toBe(false)
    expect([...rootTokens].some((token) => token.startsWith('rounded-'))).toBe(false)
    const rowTokens = classTokens(row.className)
    expect(rowTokens.has('py-space-2')).toBe(true)
    expect(rowTokens.has('px-space-3')).toBe(true)
    expect(rowTokens.has('md:px-space-4')).toBe(true)
  })

  it('T16: uses md CSS classes only, never calls matchMedia, and keeps outer structure across hosts', async () => {
    const matchMedia = vi.fn()
    vi.stubGlobal('matchMedia', matchMedia)
    const bare = render(<NavBar title="Width" actions={<button type="button">Act</button>} />)
    const row = bare.container.querySelector('[data-slot="nav-bar-row"]') as HTMLElement
    const tokens = classTokens(row.className)
    expect(tokens.has('md:gap-space-3')).toBe(true)
    expect(tokens.has('md:px-space-4')).toBe(true)
    expect(
      [...tokens].some(
        (token) =>
          token.startsWith('@') || token.startsWith('sm:') || token.startsWith('lg:') || token.includes('@container'),
      ),
    ).toBe(false)
    expect(matchMedia).not.toHaveBeenCalled()
    bare.unmount()

    const renderHost = async (platform: 'telegram' | 'browser') => {
      const bridge = createMockBridge({ platform })
      const view = render(
        <UnibridgeProvider bridge={bridge} autoConnect={false} controls={{ eagerFallback: true }}>
          <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back: vi.fn() }} />
          <NavBar
            title="Title"
            actions={
              <button type="button" aria-label="More">
                More
              </button>
            }
          />
        </UnibridgeProvider>,
      )
      await connectBridge(bridge)
      return view
    }
    const nativeView = await renderHost('telegram')
    const fallbackView = await renderHost('browser')
    const parts = (container: HTMLElement) =>
      Array.from(container.querySelectorAll('[data-slot]')).map((element) => element.getAttribute('data-slot'))

    expect(parts(fallbackView.container)).toEqual([
      'nav-bar',
      'nav-bar-row',
      'nav-bar-leading',
      'nav-bar-back',
      'nav-bar-title',
      'nav-bar-actions',
    ])
    expect(parts(nativeView.container)).toEqual(['nav-bar', 'nav-bar-row', 'nav-bar-title', 'nav-bar-actions'])
    for (const slot of ['nav-bar', 'nav-bar-row', 'nav-bar-title', 'nav-bar-actions']) {
      expect(nativeView.container.querySelector(`[data-slot="${slot}"]`)?.className).toBe(
        fallbackView.container.querySelector(`[data-slot="${slot}"]`)?.className,
      )
    }
  })

  it('T20: composes inside Split content with the menu preserved and a fluid width contract', () => {
    const view = render(
      <Split
        menu={<span data-testid="split-menu">Menu</span>}
        content={
          <div data-testid="split-scroll" className="flex min-h-0 min-w-0 flex-col overflow-y-auto">
            <NavBar
              leading={<span>Lead</span>}
              title={<span>Very long title for the fluid content column</span>}
              actions={<button type="button">Action</button>}
            />
          </div>
        }
      />,
    )
    const split = view.container.querySelector('[data-slot="split"]') as HTMLElement
    const content = view.container.querySelector('[data-slot="split-content"]') as HTMLElement
    const nav = view.container.querySelector('[data-slot="nav-bar"]') as HTMLElement
    const menu = view.getByTestId('split-menu')
    expect(menu).toHaveTextContent('Menu')
    expect(split.contains(menu)).toBe(true)
    expect(content.contains(nav)).toBe(true)
    expect(nav.parentElement).toBe(view.getByTestId('split-scroll'))

    const rootTokens = classTokens(nav.className)
    expect(
      [...rootTokens].some(
        (token) => /^(?:w|min-w|max-w|basis)-/.test(token) || token === 'fixed' || token === 'absolute',
      ),
    ).toBe(false)
    expect(nav.style.width).toBe('')
    expect(rootTokens.has('sticky')).toBe(true)
    const title = nav.querySelector('[data-slot="nav-bar-title"]') as HTMLElement
    expectSlotTokens(title.className, ['min-w-0', 'flex-1', 'truncate'])
    const leading = nav.querySelector('[data-slot="nav-bar-leading"]') as HTMLElement
    const actions = nav.querySelector('[data-slot="nav-bar-actions"]') as HTMLElement
    for (const cluster of [leading, actions]) {
      expectSlotTokens(cluster.className, ['flex', 'shrink-0', 'items-center', 'gap-space-2'])
    }
  })

  it('T21: composes full width above Split via caller layout without placement props or Split coupling', () => {
    const view = render(
      <div data-testid="page-frame" className="flex min-h-dvh flex-col">
        <NavBar back="never" title={<span>Above title</span>} actions={<button type="button">Action</button>} />
        <Split
          menu={<span data-testid="split-menu">Menu</span>}
          content={<span data-testid="split-content">Content</span>}
        />
      </div>,
    )
    const nav = view.container.querySelector('[data-slot="nav-bar"]') as HTMLElement
    const split = view.container.querySelector('[data-slot="split"]') as HTMLElement
    expect(nav.parentElement).toBe(view.getByTestId('page-frame'))
    expect(split.parentElement).toBe(view.getByTestId('page-frame'))
    expect(nav.contains(split)).toBe(false)
    expect(split.contains(nav)).toBe(false)
    expect(view.getByTestId('split-menu')).toBeInTheDocument()
    expect(view.getByTestId('split-content')).toBeInTheDocument()

    const tokens = classTokens(nav.className)
    expect(
      [...tokens].some((token) => /^(?:w|min-w|max-w|basis)-/.test(token) || token === 'fixed' || token === 'absolute'),
    ).toBe(false)
    expect(nav.style.width).toBe('')
    const navSource = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), './nav-bar.tsx'), 'utf8')
    expect(navSource).not.toMatch(/\bplacement\b/)
    expect(navSource).not.toContain('./split')
    expect(navSource).not.toContain('Split')
  })

  it('T17: exports NavBar and navBarVariants from the package root and mentions all public names in docs/llms.txt', () => {
    expect(RootNavBar).toBe(NavBar)
    expect(rootNavBarVariants).toBe(navBarVariants)
    const llmsPath = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../docs/llms.txt')
    const llms = readFileSync(llmsPath, 'utf8')
    for (const name of ['NavBar', 'navBarVariants', 'NavBarProps', 'NavBarBackPolicy']) {
      expect(llms).toContain(name)
    }
  })

  it('T18: exposes native buttons, accessible back name, hidden icon, focus ring, and no extra tab stop', async () => {
    const bridge = createMockBridge({ platform: 'browser' })
    const back = vi.fn()
    const view = render(
      <UnibridgeProvider bridge={bridge} autoConnect={false} controls={{ eagerFallback: true }}>
        <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back }} />
        <NavBar
          title={<h2>Details</h2>}
          actions={
            <button type="button" aria-label="More actions">
              More
            </button>
          }
        />
      </UnibridgeProvider>,
    )
    await connectBridge(bridge)

    const backButton = within(view.container).getByRole('button', { name: 'Back' })
    expect(backButton).toHaveAttribute('type', 'button')
    expect(backButton).toHaveAttribute('data-slot', 'nav-bar-back')
    expect(backButton.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(classTokens(backButton.className).has('focus-visible:ring-2')).toBe(true)
    expect(classTokens(backButton.className).has('focus-visible:ring-ring')).toBe(true)
    expect(classTokens(backButton.className).has('size-control-md')).toBe(true)
    expect(classTokens(backButton.className).has('rounded-control')).toBe(true)

    const root = view.container.querySelector('[data-slot="nav-bar"]') as HTMLElement
    const row = view.container.querySelector('[data-slot="nav-bar-row"]') as HTMLElement
    const title = view.container.querySelector('[data-slot="nav-bar-title"]') as HTMLElement
    for (const element of [root, row, title]) {
      expect(element).not.toHaveAttribute('tabindex')
    }
    expect(view.container.querySelectorAll('[tabindex]')).toHaveLength(0)
    expect(
      within(view.container)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Back', 'More actions'])
    const more = within(view.container).getByRole('button', { name: 'More actions' })
    for (const control of [backButton, more]) {
      expect(control.tagName).toBe('BUTTON')
      expect(control).toHaveAttribute('type', 'button')
      expect(control).not.toBeDisabled()
      expect(control).not.toHaveAttribute('tabindex')
      expect((control as HTMLButtonElement).tabIndex).toBe(0)
    }
    expect(backButton.compareDocumentPosition(more) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    ;(document.activeElement as HTMLElement | null)?.blur()
    expect(simulateBrowserTabTraversal(root)).toBe(backButton)
    expect(document.activeElement).toBe(backButton)
    expect(simulateBrowserTabTraversal(root)).toBe(more)
    expect(document.activeElement).toBe(more)
    expect(simulateBrowserTabTraversal(root, true)).toBe(backButton)
    expect(document.activeElement).toBe(backButton)
    fireEvent.keyDown(row, { key: 'Escape' })
    expect(back).not.toHaveBeenCalled()
  })

  it('T19: never acquires the host back control and keeps policy logic in nav-bar.tsx', () => {
    const sourcePath = resolve(dirname(fileURLToPath(import.meta.url)), './nav-bar.tsx')
    const source = readFileSync(sourcePath, 'utf8')
    expect(source).not.toContain('useBackButton')
    expect(source).not.toContain('useHostBackButton')
    expect(source).not.toContain('.acquire(')
  })
})
