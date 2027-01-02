import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import minisPackage from '../../../packages/minis/package.json'
import { createMinisHistory } from '@macrox-pro/minis/router-tanstack'
import type { ParsedLocation } from '@tanstack/react-router'
import { stubMatchMedia } from '../../../packages/minis/src/testing/media'
import { App, createPlaygroundBackTransitionGate, createPlaygroundViewTransition } from './app'

function visit(path: string) {
  window.history.replaceState(null, '', path)
}

async function openSelect(label: string) {
  fireEvent.click(screen.getByLabelText(label))
  const listbox = await screen.findByRole('listbox')
  await act(async () => {})
  return listbox
}

async function chooseSelect(label: string, optionName: RegExp | string) {
  const listbox = await openSelect(label)
  fireEvent.click(within(listbox).getByRole('option', { name: optionName }))
  await waitFor(() =>
    expect(document.querySelector('[data-slot="select-listbox"], [data-slot="multi-select-listbox"]')).toBeNull(),
  )
}

const storageStatus = () => screen.getByTestId('storage-status')

type ViewTransitionInput = (() => Promise<void>) | { update: () => Promise<void>; types?: string[] }
const originalWindowCss = Object.getOwnPropertyDescriptor(window, 'CSS')
const originalWindowScrollY = Object.getOwnPropertyDescriptor(window, 'scrollY')
const originalWindowScrollTo = Object.getOwnPropertyDescriptor(window, 'scrollTo')

function stubTypedViewTransitions(selectorSupport = true, available = true, supportsApi = true) {
  const startViewTransition = vi.fn((input: ViewTransitionInput) => ({
    updateCallbackDone: Promise.resolve().then(() => (typeof input === 'function' ? input() : input.update())),
  }))
  if (available) {
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: startViewTransition,
    })
  }
  Object.defineProperty(window, 'CSS', {
    configurable: true,
    value: supportsApi ? { supports: vi.fn(() => selectorSupport) } : {},
  })
  return startViewTransition
}

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {}
  visit('/')
})

afterEach(() => {
  cleanup()
  Reflect.deleteProperty(document, 'startViewTransition')
  if (originalWindowCss) Object.defineProperty(window, 'CSS', originalWindowCss)
  else Reflect.deleteProperty(window, 'CSS')
  if (originalWindowScrollY) Object.defineProperty(window, 'scrollY', originalWindowScrollY)
  else Reflect.deleteProperty(window, 'scrollY')
  if (originalWindowScrollTo) Object.defineProperty(window, 'scrollTo', originalWindowScrollTo)
  else Reflect.deleteProperty(window, 'scrollTo')
  vi.unstubAllGlobals()
  visit('/')
})

describe('playground sandbox', () => {
  it('updates scheme, preset and custom accent through MinisProvider', async () => {
    render(<App />)
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('MINIS PLAYGROUND')
    expect(document.title).toBe('MINIS PLAYGROUND')
    expect(screen.getByTestId('minis-version')).toHaveTextContent(`v${minisPackage.version}`)
    expect(document.querySelector('img[src="/logo.svg"]')).toHaveAttribute('alt', '')
    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }))
    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-minis-theme', 'dark'))
    expect(screen.getByTestId('resolved-scheme')).toHaveTextContent('dark')
    const preset = screen.getByLabelText('Theme preset')
    await chooseSelect('Theme preset', /Telegram Night ThemeParams/)
    await waitFor(() =>
      expect(document.documentElement.style.getPropertyValue('--minis-override-background')).toBe('#17212b'),
    )
    expect(preset).toHaveTextContent('Telegram Night ThemeParams')
    fireEvent.change(screen.getByLabelText('Accent color'), { target: { value: '#ff0000' } })
    await waitFor(() =>
      expect(document.documentElement.style.getPropertyValue('--minis-override-primary')).toBe('#ff0000'),
    )
    expect(preset).toHaveTextContent('Custom accent')
    fireEvent.click(screen.getByRole('button', { name: 'Reset accent' }))
    await waitFor(() => expect(preset).toHaveTextContent('Host defaults'))
    expect(document.documentElement.style.getPropertyValue('--minis-override-primary')).toBe('')
  })

  it('shows live bridge state, launch, safe-area diagnostics and read-only fullscreen', async () => {
    render(<App />)
    expect(await screen.findByTestId('bridge-platform')).toHaveTextContent('browser')
    await waitFor(() => expect(screen.getByTestId('bridge-status')).toHaveTextContent('ready'))
    expect(screen.getByTestId('safe-area-source')).toHaveTextContent(/none|css-env|host|override/)
    expect(screen.getByTestId('safe-area-total')).toHaveTextContent(/top \d+px/)
    expect(screen.getByTestId('safe-area-detail')).toHaveTextContent(/Device .* Content /)
    expect(screen.getByTestId('bridge-launch')).toBeInTheDocument()
    expect(screen.getByTestId('safe-area-preview')).toBeInTheDocument()
    expect(screen.getByTestId('preview-mode')).toHaveTextContent('Preview mode: real host / browser detection')
    expect(screen.getByTestId('adapter-source')).toHaveTextContent('Runtime adapter source: browser-fallback')
    const fullscreen = screen.getByTestId('fullscreen')
    expect(fullscreen).toHaveAttribute('data-state', 'unavailable')
    expect(fullscreen).toHaveTextContent(/Fullscreen unknown.*read-only/)
    expect(screen.queryByRole('button', { name: /fullscreen/i })).not.toBeInTheDocument()
  })

  it('closes an overlay with host Back before popping the details route', async () => {
    render(<App />)
    fireEvent.click(await screen.findByRole('button', { name: 'Open modal' }))
    expect(await screen.findByRole('dialog', { name: 'Modal overlay' })).toBeInTheDocument()
    // The fallback host Back control is inert behind the modal overlay; pressing it models a host back event.
    fireEvent.click(screen.getByRole('button', { name: 'Back', hidden: true }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Modal overlay' })).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('MINIS PLAYGROUND')
    fireEvent.click(screen.getByRole('button', { name: 'Push details route' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Details route' })).toBeInTheDocument()
    expect(document.title).toBe('Details — MINIS PLAYGROUND')
    fireEvent.click(await screen.findByRole('button', { name: 'Back' }))
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('MINIS PLAYGROUND'))
  })

  it('animates only typed forward pushes and explicit in-app Back requests', async () => {
    stubMatchMedia({ md: false })
    const startViewTransition = stubTypedViewTransitions()
    render(<App />)
    await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })
    expect(window.history.scrollRestoration).toBe('manual')

    fireEvent.click(screen.getByRole('button', { name: 'Push details route' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Details route' })).toBeInTheDocument()
    await waitFor(() => expect(startViewTransition).toHaveBeenCalledTimes(1))
    expect(startViewTransition).toHaveBeenNthCalledWith(1, expect.objectContaining({ types: ['minis-push'] }))

    fireEvent.click(screen.getByRole('button', { name: 'Back to home' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    await waitFor(() => expect(startViewTransition).toHaveBeenCalledTimes(2))
    expect(startViewTransition).toHaveBeenNthCalledWith(2, expect.objectContaining({ types: ['minis-pop'] }))

    fireEvent.click(screen.getByRole('button', { name: 'Push details route' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Details route' })).toBeInTheDocument()
    await waitFor(() => expect(startViewTransition).toHaveBeenCalledTimes(3))
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    await waitFor(() => expect(startViewTransition).toHaveBeenCalledTimes(4))
    expect(startViewTransition).toHaveBeenNthCalledWith(4, expect.objectContaining({ types: ['minis-pop'] }))

    fireEvent.click(screen.getByRole('button', { name: 'Push details route' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Details route' })).toBeInTheDocument()
    await waitFor(() => expect(startViewTransition).toHaveBeenCalledTimes(5))
    await act(async () => window.history.back())
    expect(await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    expect(startViewTransition).toHaveBeenCalledTimes(5)

    await act(async () => window.history.forward())
    expect(await screen.findByRole('heading', { level: 1, name: 'Details route' })).toBeInTheDocument()
    await waitFor(() => expect(startViewTransition).toHaveBeenCalledTimes(6))
    expect(startViewTransition).toHaveBeenNthCalledWith(6, expect.objectContaining({ types: ['minis-push'] }))
  })

  it('guards duplicate in-app Back dispatch until the router history notifies', async () => {
    stubMatchMedia({ md: false })
    const startViewTransition = stubTypedViewTransitions()
    render(<App />)
    fireEvent.click(await screen.findByRole('button', { name: 'Push details route' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Details route' })).toBeInTheDocument()
    await waitFor(() => expect(startViewTransition).toHaveBeenCalledTimes(1))

    const backButton = screen.getByRole('button', { name: 'Back to home' })
    fireEvent.click(backButton)
    fireEvent.click(backButton)
    expect(await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    await waitFor(() => expect(startViewTransition).toHaveBeenCalledTimes(2))
    expect(startViewTransition).toHaveBeenNthCalledWith(2, expect.objectContaining({ types: ['minis-pop'] }))
  })

  it.each([
    ['unsupported type selector', false, true, true],
    ['missing startViewTransition', true, false, true],
    ['missing CSS.supports', true, true, false],
  ])('skips app transitions with %s', async (_label, selectorSupport, available, supportsApi) => {
    stubMatchMedia({ md: false })
    const startViewTransition = stubTypedViewTransitions(selectorSupport, available, supportsApi)
    render(<App />)
    await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })
    fireEvent.click(screen.getByRole('button', { name: 'Push details route' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Details route' })).toBeInTheDocument()
    expect(startViewTransition).not.toHaveBeenCalled()
  })

  it('lets overlay host Back close the overlay without dispatching a route Back transition', async () => {
    stubMatchMedia({ md: false })
    const startViewTransition = stubTypedViewTransitions()
    render(<App />)
    await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })

    fireEvent.click(screen.getByRole('button', { name: 'Open modal' }))
    expect(await screen.findByRole('dialog', { name: 'Modal overlay' })).toBeInTheDocument()
    startViewTransition.mockClear()
    fireEvent.click(screen.getByRole('button', { name: 'Back', hidden: true }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Modal overlay' })).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    expect(startViewTransition).not.toHaveBeenCalled()
  })

  it('clears a blocked Back request and admits the next exact router history pop', async () => {
    const history = createMinisHistory({ mode: 'browser' })
    const gate = createPlaygroundBackTransitionGate(history)
    history.push('/details')
    history.flush()
    gate.attach()
    const blockedEntry = history.location
    const unblock = history.block({ blockerFn: () => true })

    expect(gate.request()).toBe(true)
    await waitFor(() => expect(history.location.pathname).toBe('/details'))
    expect(gate.consume(blockedEntry, history.location)).toBe(false)

    unblock()
    const fromLocation = history.location
    expect(gate.request()).toBe(true)
    await waitFor(() => expect(history.location.pathname).toBe('/'))
    const toLocation = history.location
    expect(gate.consume(fromLocation, toLocation)).toBe(true)
    expect(gate.consume(fromLocation, toLocation)).toBe(false)
    gate.dispose()
    history.destroy()
  })

  it('restores the prior route scroll position after explicit in-app Back', async () => {
    stubMatchMedia({ md: false })
    stubTypedViewTransitions()
    const scrollTo = vi.fn()
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 400 })
    Object.defineProperty(window, 'scrollTo', { configurable: true, value: scrollTo })
    render(<App />)
    await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })
    expect(window.history.scrollRestoration).toBe('manual')
    document.dispatchEvent(new Event('scroll'))

    fireEvent.click(screen.getByRole('button', { name: 'Push details route' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Details route' })).toBeInTheDocument()
    scrollTo.mockClear()
    fireEvent.click(screen.getByRole('button', { name: 'Back to home' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    await waitFor(() => expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 400, left: 0 })))
  })

  it('consumes an in-app Back ticket and skips synchronously while a route match is pending', () => {
    const history = createMinisHistory({ mode: 'memory', initialEntries: ['/', '/details'] })
    const gate = createPlaygroundBackTransitionGate(history)
    gate.attach()
    const fromLocation = history.location as unknown as ParsedLocation
    expect(gate.request()).toBe(true)
    const toLocation = history.location as unknown as ParsedLocation
    const transition = createPlaygroundViewTransition(gate, () => true)

    if (typeof transition.types !== 'function') throw new Error('Expected a types callback')
    expect(
      transition.types({ fromLocation, toLocation, pathChanged: true, hrefChanged: true, hashChanged: false }),
    ).toBe(false)
    expect(gate.consume(fromLocation, toLocation)).toBe(false)
    gate.dispose()
  })

  it('keeps the protected form open through implicit dismissal until an explicit action', async () => {
    render(<App />)
    fireEvent.click(await screen.findByRole('button', { name: 'Open protected form' }))
    const dialog = await screen.findByRole('dialog', { name: 'Protected form' })

    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(dialog).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Back', hidden: true }))
    expect(dialog).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Protected form' })).not.toBeInTheDocument())
  })

  it('renders the lazy showcase with a Select and MultiSelect form scenario', async () => {
    render(<App />)
    fireEvent.click(await screen.findByRole('link', { name: 'Showcase' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Component showcase' })).toBeInTheDocument()
    expect(document.title).toBe('Component showcase — MINIS PLAYGROUND')
    expect(screen.getByRole('link', { name: 'Showcase' })).toHaveAttribute('aria-current', 'page')
    const starting = screen.getByLabelText('Starting screen')
    await chooseSelect('Starting screen', /Details/)
    expect(starting).toHaveTextContent('Details')
    expect(screen.getByTestId('form-state')).toHaveTextContent('screen details')
    const filters = await openSelect('Showcase filters')
    expect(within(filters).getByRole('option', { name: /Date and Time/ })).toBeInTheDocument()
    fireEvent.click(within(filters).getByRole('option', { name: /Navigation/ }))
    await waitFor(() =>
      expect(screen.getByTestId('form-state')).toHaveTextContent('sections forms,overlays,navigation'),
    )
    expect(document.querySelectorAll('[data-slot="multi-select-chip"]')).toHaveLength(3)
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="multi-select-listbox"]')).toBeNull())
    fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }))
    await waitFor(() => expect(screen.getByTestId('form-state')).toHaveTextContent('sections none'))
    expect(document.querySelectorAll('[data-slot="multi-select-chip"]')).toHaveLength(0)
  })

  it('keeps Home as the canonical overlay lab with one CTA per destination and explicit showcase loading', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })
    expect(screen.getByRole('button', { name: 'Open component showcase' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Push details route' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Browse the showcase' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Try host back on Details' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open modal' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Showcase' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Component showcase' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Open modal' })).not.toBeInTheDocument()
    const loadingSwitch = screen.getByRole('switch', { name: 'Show sample button loading' })
    fireEvent.click(loadingSwitch)
    const loadingButton = screen.getByRole('button', { name: 'Saving' })
    expect(loadingButton).toBeDisabled()
    expect(loadingButton).toHaveAttribute('aria-busy', 'true')
    fireEvent.click(loadingSwitch)
    expect(screen.getByRole('button', { name: 'Tap to load' })).toBeEnabled()

    fireEvent.click(screen.getByRole('link', { name: 'Open the overlay and host-Back lab on Home' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    await waitFor(() => expect(document.getElementById('overlay-lab')).toHaveFocus())
  })

  it('reports fallback capabilities and storage outcomes including invalid keys and unavailable scopes', async () => {
    render(<App />)
    expect(await screen.findByTestId('capabilities-lab')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByTestId('bridge-status')).toHaveTextContent('ready'))
    await waitFor(() => {
      expect(document.querySelector('[data-feature="storage"]')).toHaveAttribute('data-state', 'browser-fallback')
      expect(document.querySelector('[data-feature="lifecycle"]')).toHaveAttribute('data-state', 'browser-fallback')
      expect(document.querySelector('[data-feature="haptics"]')).toHaveAttribute('data-state', 'unavailable')
      expect(document.querySelector('[data-feature="share"]')).toHaveAttribute('data-state', 'unavailable')
      expect(document.querySelector('[data-feature="backButton"]')).toHaveAttribute('data-state', 'control-fallback')
      expect(document.querySelector('[data-feature="dialog"]')).toHaveAttribute('data-state', 'control-fallback')
    })
    fireEvent.click(await screen.findByRole('button', { name: 'Main action' }))
    expect(screen.getByTestId('button-press-counts')).toHaveTextContent('main 1')
    fireEvent.click(screen.getByRole('button', { name: 'Secondary action' }))
    expect(screen.getByTestId('button-press-counts')).toHaveTextContent('secondary 1')
    expect(screen.getByTestId('controls-state')).toHaveTextContent(/main fallback visible/)
    fireEvent.click(screen.getByRole('switch', { name: 'Acquire host main and secondary buttons' }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Main action' })).not.toBeInTheDocument())
    for (const name of ['Impact', 'Share link', 'Scan QR', 'Request phone']) {
      expect(screen.getByRole('button', { name })).toBeDisabled()
    }
    expect(screen.getByRole('switch', { name: 'Request closing confirmation' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Lifecycle ready' }))
    expect(screen.getByTestId('lifecycle-status')).toHaveTextContent('Lifecycle ready() called')
    expect(document.querySelectorAll('[data-testid^="storage-scope-"]')).toHaveLength(0)
    expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-scope', 'storage')
    expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-source', 'browser-fallback')
    expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-available', 'true')
    expect(screen.getByTestId('storage-detail')).toHaveTextContent('Device storage')
    expect(screen.getByTestId('storage-source')).toHaveTextContent('browser-fallback')
    expect(screen.getByTestId('storage-limits')).toHaveTextContent('Limits: No documented limits (host-enforced)')
    await waitFor(() => expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'absent'))
    expect(screen.getByTestId('storage-current')).toHaveTextContent('Not set in Device storage.')
    expect(screen.getByTestId('storage-known-keys-empty')).toHaveTextContent('No keys recorded for this scope yet.')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'success'))
    expect(storageStatus()).toHaveTextContent(
      'Saved "minis-playground-note" in Device storage; read-after-write matched.',
    )
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'present')
    expect(screen.getByTestId('storage-current')).toHaveTextContent('"Hello from the MINIS PLAYGROUND"')
    expect(await screen.findByRole('button', { name: 'minis-playground-note' })).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Read' })).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: 'Read' }))
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'success'))
    expect(storageStatus()).toHaveTextContent(
      'Read "minis-playground-note" from Device storage: "Hello from the MINIS PLAYGROUND".',
    )
    await waitFor(() => expect(screen.getByRole('button', { name: 'Remove' })).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'success'))
    expect(storageStatus()).toHaveTextContent('Removed "minis-playground-note" from Device storage; now not set.')
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'absent')
    expect(screen.getByTestId('storage-current')).toHaveTextContent('Not set in Device storage.')
    expect(screen.getByRole('button', { name: 'minis-playground-note' })).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Read' })).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: 'Read' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent('"minis-playground-note" is not set in Device storage.'),
    )
    fireEvent.change(screen.getByLabelText('Storage key'), { target: { value: '' } })
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'unknown')
    expect(screen.getByTestId('storage-current')).toHaveTextContent('Enter a storage key to check the stored value.')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'failed'))
    expect(storageStatus()).toHaveTextContent('Storage key must be a non-empty string')
    expect(screen.getByTestId('storage-known-keys')).not.toHaveTextContent('""')
    fireEvent.change(screen.getByLabelText('Storage scope'), { target: { value: 'cloudStorage' } })
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'unsupported'))
    expect(storageStatus()).toHaveTextContent('Cloud storage is unavailable on this host.')
    expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-scope', 'cloudStorage')
    expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-source', 'unavailable')
    expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-available', 'false')
    expect(screen.getByTestId('storage-source')).toHaveTextContent('unavailable')
    expect(screen.getByTestId('storage-limits')).toHaveTextContent('Limits: not exposed while unavailable')
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'unavailable')
    expect(screen.getByTestId('storage-current')).toHaveTextContent('Not available in Cloud storage.')
    expect(screen.getByTestId('storage-known-keys-empty')).toBeInTheDocument()
    for (const name of ['Save', 'Read', 'Remove']) expect(screen.getByRole('button', { name })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Storage scope'), { target: { value: 'storage' } })
    await waitFor(() => expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-scope', 'storage'))
    expect(await screen.findByRole('button', { name: 'minis-playground-note' })).toBeEnabled()
  })

  it('runs alert, confirm and choice dialog outcomes through fallback dialogs', async () => {
    render(<App />)
    fireEvent.click(await screen.findByRole('button', { name: 'Ask confirmation' }))
    let dialog = await screen.findByRole('dialog', { name: 'Confirm' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Confirm' }))
    await waitFor(() => expect(screen.getByTestId('dialog-result')).toHaveTextContent('Confirm returned true'))
    fireEvent.click(screen.getByRole('button', { name: 'Show alert' }))
    dialog = await screen.findByRole('dialog', { name: 'Alert' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'OK' }))
    await waitFor(() => expect(screen.getByTestId('dialog-result')).toHaveTextContent('Alert acknowledged'))
    fireEvent.click(screen.getByRole('button', { name: 'Ask confirmation' }))
    dialog = await screen.findByRole('dialog', { name: 'Confirm' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.getByTestId('dialog-result')).toHaveTextContent('Confirm returned false'))
    fireEvent.click(screen.getByRole('button', { name: 'Show choices' }))
    dialog = await screen.findByRole('dialog', { name: 'Choose an option' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(screen.getByTestId('dialog-result')).toHaveTextContent('Show returned discard'))
  })

  it('keeps mobile controls inert and restores focus on close, route navigation and breakpoint changes', async () => {
    const media = stubMatchMedia({ md: false })
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    const shell = screen.getByTestId('playground-controls-shell')
    const toggle = screen.getByRole('button', { name: 'Show controls' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveAttribute('aria-controls', 'playground-controls')
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(screen.queryByRole('complementary', { name: 'Playground controls' })).not.toBeInTheDocument()
    fireEvent.click(toggle)
    expect(toggle).toHaveAccessibleName('Hide controls')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(shell).not.toHaveAttribute('aria-hidden')
    expect(shell).not.toHaveAttribute('inert')
    within(screen.getByRole('complementary', { name: 'Playground controls' }))
      .getByRole('link', { name: 'Home' })
      .focus()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(toggle).toHaveAccessibleName('Show controls')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(toggle).toHaveFocus()
    fireEvent.click(toggle)
    const showcaseLink = within(screen.getByRole('complementary', { name: 'Playground controls' })).getByRole('link', {
      name: 'Showcase',
    })
    showcaseLink.focus()
    fireEvent.click(showcaseLink, { button: 1 })
    expect(screen.getByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    fireEvent.click(showcaseLink, { metaKey: true })
    expect(screen.getByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    showcaseLink.addEventListener('click', (event) => event.preventDefault(), { capture: true, once: true })
    fireEvent.click(showcaseLink)
    expect(screen.getByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    fireEvent.click(showcaseLink)
    expect(await screen.findByRole('heading', { level: 1, name: 'Component showcase' })).toBeInTheDocument()
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(toggle).toHaveFocus()
    fireEvent.click(toggle)
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(toggle).toHaveFocus()
    act(() => media.set({ md: true }))
    expect(shell).not.toHaveAttribute('aria-hidden')
    expect(shell).not.toHaveAttribute('inert')
    const homeLink = within(screen.getByRole('complementary', { name: 'Playground controls' })).getByRole('link', {
      name: 'Home',
    })
    homeLink.focus()
    act(() => media.set({ md: false }))
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(toggle).toHaveFocus()
    act(() => media.set({ md: true }))
    expect(shell).not.toHaveAttribute('aria-hidden')
    expect(shell).not.toHaveAttribute('inert')

    act(() => media.set({ md: false }))
    fireEvent.click(toggle)
    const homeLinkAfterNavigation = within(
      screen.getByRole('complementary', { name: 'Playground controls' }),
    ).getByRole('link', { name: 'Home' })
    homeLinkAfterNavigation.focus()
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(toggle).toHaveFocus()
  })

  it.each([
    ['browser Back', 'browser'],
    ['explicit in-app Back', 'in-app'],
  ] as const)('keeps mobile controls closed after %s returns Home', async (_label, backMethod) => {
    stubMatchMedia({ md: false })
    render(<App />)
    await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })

    const shell = screen.getByTestId('playground-controls-shell')
    const toggle = screen.getByRole('button', { name: 'Show controls' })
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(shell).not.toHaveAttribute('aria-hidden')
    expect(shell).not.toHaveAttribute('inert')

    const detailsLink = within(screen.getByRole('complementary', { name: 'Playground controls' })).getByRole('link', {
      name: 'Details',
    })
    detailsLink.focus()
    fireEvent.click(detailsLink)
    expect(await screen.findByRole('heading', { level: 1, name: 'Details route' })).toBeInTheDocument()
    await waitFor(() => {
      expect(toggle).toHaveAccessibleName('Show controls')
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
      expect(shell).toHaveAttribute('aria-hidden', 'true')
      expect(shell).toHaveAttribute('inert')
      expect(toggle).toHaveFocus()
    })

    if (backMethod === 'browser') {
      await act(async () => window.history.back())
    } else {
      const backButton = screen.getByRole('button', { name: 'Back to home' })
      backButton.focus()
      fireEvent.click(backButton)
    }

    expect(await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    await waitFor(() => {
      expect(toggle).toHaveAccessibleName('Show controls')
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
      expect(shell).toHaveAttribute('aria-hidden', 'true')
      expect(shell).toHaveAttribute('inert')
    })
  })

  it('exercises native features and host controls with mock previews', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    await chooseSelect('Host preview', /Mock Telegram/)
    await waitFor(() => expect(screen.getByTestId('bridge-platform')).toHaveTextContent('telegram'))
    expect(screen.getByTestId('preview-mode')).toHaveTextContent('Preview mode: mock preview — Mock Telegram')
    expect(screen.getByTestId('adapter-source')).toHaveTextContent('Runtime adapter source: mock preview')
    expect(screen.getByTestId('fullscreen')).toHaveAttribute('data-state', 'off')
    expect(screen.getByTestId('fullscreen')).toHaveTextContent('Fullscreen off · scope host-shell (read-only)')
    await waitFor(() => {
      expect(document.querySelector('[data-feature="qr"]')).toHaveAttribute('data-state', 'mock')
      expect(document.querySelector('[data-feature="dialog"]')).toHaveAttribute('data-state', 'mock')
      expect(document.querySelector('[data-feature="backButton"]')).toHaveAttribute('data-state', 'mock')
      expect(document.querySelector('[data-feature="share"]')).toHaveAttribute('data-state', 'unavailable')
    })
    expect(screen.getByTestId('safe-area-total')).toHaveTextContent('top 44px')
    expect(screen.getByTestId('host-theme')).toHaveTextContent(/host palette published/)
    expect(screen.getByTestId('controls-state')).toHaveTextContent(/main native/)
    expect(screen.queryByRole('button', { name: 'Main action' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Share link' })).toBeDisabled()
    const impact = await screen.findByRole('button', { name: 'Impact' })
    expect(impact).toBeEnabled()
    fireEvent.click(impact)
    expect(screen.getByTestId('haptics-status')).toHaveTextContent('Impact light sent')
    fireEvent.click(screen.getByRole('button', { name: 'Get location' }))
    await waitFor(() => expect(screen.getByTestId('location-status')).toHaveTextContent('Location 1.00, 2.00 ±3m'))
    fireEvent.click(screen.getByRole('button', { name: 'Scan QR' }))
    await waitFor(() => expect(screen.getByTestId('qr-status')).toHaveTextContent('QR: mock-qr'))
    fireEvent.click(screen.getByRole('button', { name: 'Request phone' }))
    await waitFor(() => expect(screen.getByTestId('phone-status')).toHaveTextContent('Phone request completed'))
    const closingSwitch = screen.getByRole('switch', { name: 'Request closing confirmation' })
    expect(closingSwitch).toBeEnabled()
    fireEvent.click(closingSwitch)
    expect(screen.getByTestId('closing-status')).toHaveTextContent('closingConfirmation: active')
    fireEvent.click(screen.getByRole('button', { name: 'Ask confirmation' }))
    await waitFor(() => expect(screen.getByTestId('dialog-result')).toHaveTextContent('Confirm returned true'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-source', 'mock'))
    await waitFor(() => expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'absent'))
    fireEvent.change(screen.getByLabelText('Storage scope'), { target: { value: 'cloudStorage' } })
    await waitFor(() => expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-scope', 'cloudStorage'))
    await waitFor(() => expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'absent'))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent(
        'Saved "minis-playground-note" in Cloud storage; read-after-write matched.',
      ),
    )
    expect(screen.getByTestId('storage-current')).toHaveTextContent('"Hello from the MINIS PLAYGROUND"')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Read' })).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: 'Read' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent(
        'Read "minis-playground-note" from Cloud storage: "Hello from the MINIS PLAYGROUND".',
      ),
    )
    await waitFor(() => expect(screen.getByRole('button', { name: 'Remove' })).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent('Removed "minis-playground-note" from Cloud storage; now not set.'),
    )
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'absent')
    await waitFor(() => expect(screen.getByLabelText('Storage scope')).toBeEnabled())
    fireEvent.change(screen.getByLabelText('Storage scope'), { target: { value: 'secureStorage' } })
    await waitFor(() => expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-scope', 'secureStorage'))
    await waitFor(() => expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'absent'))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent(
        'Saved "minis-playground-note" in Secure storage; read-after-write matched.',
      ),
    )
    expect(screen.getByTestId('storage-current')).toHaveTextContent('"Hello from the MINIS PLAYGROUND"')
    await waitFor(() => expect(screen.getByLabelText('Storage scope')).toBeEnabled())
    await chooseSelect('Host preview', /Mock VK/)
    await waitFor(() => expect(screen.getByTestId('bridge-platform')).toHaveTextContent('vk'))
    expect(screen.getByTestId('fullscreen')).toHaveAttribute('data-state', 'off')
    expect(screen.getByTestId('fullscreen')).toHaveTextContent('scope host-placement')
    await chooseSelect('Host preview', /Mock browser PWA/)
    await waitFor(() => expect(screen.getByTestId('bridge-platform')).toHaveTextContent('browser'))
    expect(screen.getByTestId('preview-mode')).toHaveTextContent('Preview mode: mock preview — Mock browser PWA')
    expect(screen.getByTestId('adapter-source')).toHaveTextContent('Runtime adapter source: browser-fallback')
    await chooseSelect('Host preview', /Mock VK/)
    await waitFor(() => {
      expect(document.querySelector('[data-feature="share"]')).toHaveAttribute('data-state', 'mock')
      expect(document.querySelector('[data-feature="cloudStorage"]')).toHaveAttribute('data-state', 'mock')
      expect(document.querySelector('[data-feature="qr"]')).toHaveAttribute('data-state', 'mock')
    })
    fireEvent.click(screen.getByRole('button', { name: 'Share link' }))
    await waitFor(() => expect(screen.getByTestId('share-status')).toHaveTextContent('Share completed'))
  })
})
