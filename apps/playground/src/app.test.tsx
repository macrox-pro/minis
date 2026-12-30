import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import minisPackage from '../../../packages/minis/package.json'
import { App } from './app'

function visit(path: string) {
  window.history.replaceState(null, '', path)
}

let restoreMatchMedia: (() => void) | undefined

function installMatchMedia(initial: boolean) {
  const listeners = new Set<() => void>()
  let matches = initial
  const media = {
    get matches() {
      return matches
    },
    media: '(min-width: 64rem)',
    onchange: null,
    addEventListener: (_type: string, listener: () => void) => {
      listeners.add(listener)
    },
    removeEventListener: (_type: string, listener: () => void) => {
      listeners.delete(listener)
    },
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  } as unknown as MediaQueryList
  const previous = window.matchMedia as typeof window.matchMedia | undefined
  window.matchMedia = (() => media) as unknown as typeof window.matchMedia
  restoreMatchMedia = () => {
    if (previous === undefined) Reflect.deleteProperty(window, 'matchMedia')
    else window.matchMedia = previous
  }
  return {
    set(next: boolean) {
      matches = next
      for (const listener of listeners) listener()
    },
  }
}

async function openSelect(label: string) {
  fireEvent.click(screen.getByLabelText(label))
  return waitFor(() => {
    const listbox = document.querySelector<HTMLElement>(
      '[data-slot="select-listbox"], [data-slot="multi-select-listbox"]',
    )
    expect(listbox).not.toBeNull()
    return listbox as HTMLElement
  })
}

async function chooseSelect(label: string, optionName: RegExp | string) {
  const listbox = await openSelect(label)
  fireEvent.click(within(listbox).getByRole('option', { name: optionName }))
  await waitFor(() =>
    expect(document.querySelector('[data-slot="select-listbox"], [data-slot="multi-select-listbox"]')).toBeNull(),
  )
}

beforeEach(() => {
  visit('/')
})

afterEach(() => {
  cleanup()
  visit('/')
  restoreMatchMedia?.()
  restoreMatchMedia = undefined
})

describe('playground sandbox', () => {
  it('updates scheme, preset and custom accent through MinisProvider', async () => {
    render(<App />)
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Minis Playground')
    expect(screen.getByTestId('minis-version')).toHaveTextContent(`v${minisPackage.version}`)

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
    expect(document.querySelector('[data-slot="select-after"] svg[aria-hidden="true"]')).not.toBeNull()
  })

  it('shows live bridge state, launch and safe-area diagnostics', async () => {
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
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Minis Playground')

    fireEvent.click(screen.getByRole('button', { name: 'Push details route' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Details route' })).toBeInTheDocument()
    expect(screen.getByText(/Narrow mobile widths use directional horizontal slide/)).toBeInTheDocument()
    expect(screen.getByText(/desktop has no route animation/)).toBeInTheDocument()

    fireEvent.click(await screen.findByRole('button', { name: 'Back' }))
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Minis Playground'))
  })

  it('renders the lazy showcase across representative catalog groups with interactive controls', async () => {
    render(<App />)
    fireEvent.click(await screen.findByRole('link', { name: 'Showcase' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Component showcase' })).toBeInTheDocument()
    for (const group of [
      'Typography',
      'Actions',
      'Forms',
      'Collections',
      'Display',
      'Feedback',
      'Overlays',
      'Navigation',
      'Layout',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name: group })).toBeInTheDocument()
    }
    expect(screen.getByRole('link', { name: 'Showcase' })).toHaveAttribute('aria-current', 'page')

    const notifications = screen.getByRole('switch', { name: 'Enable notifications' })
    expect(notifications).toBeChecked()
    fireEvent.click(notifications)
    expect(notifications).not.toBeChecked()

    const starting = screen.getByLabelText('Starting screen')
    const startingList = await openSelect('Starting screen')
    fireEvent.click(within(startingList).getByRole('option', { name: /Details/ }))
    await waitFor(() =>
      expect(document.querySelector('[data-slot="select-listbox"], [data-slot="multi-select-listbox"]')).toBeNull(),
    )
    expect(starting).toHaveTextContent('Details')
    expect(screen.getByTestId('form-state')).toHaveTextContent('screen details')

    const sectionsList = await openSelect('Showcase filters')
    fireEvent.click(within(sectionsList).getByRole('option', { name: /Navigation/ }))
    await waitFor(() =>
      expect(screen.getByTestId('form-state')).toHaveTextContent('sections forms,overlays,navigation'),
    )
    expect(document.querySelectorAll('[data-slot="multi-select-chip"]').length).toBe(3)
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="multi-select-listbox"]')).toBeNull())
    fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }))
    await waitFor(() => expect(screen.getByTestId('form-state')).toHaveTextContent('sections none'))
    expect(document.querySelectorAll('[data-slot="multi-select-chip"]').length).toBe(0)

    fireEvent.click(screen.getByRole('tab', { name: 'Activity' }))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Opened showcase')

    expect(screen.getByRole('button', { name: 'Add item' }).querySelector('svg[aria-hidden="true"]')).not.toBeNull()
    expect(screen.getByRole('button', { name: 'Remove item' }).querySelector('svg[aria-hidden="true"]')).not.toBeNull()

    const sectionsToggle = screen.getByRole('button', { name: 'Showcase sections' })
    const sectionsPanel = document.getElementById(sectionsToggle.getAttribute('aria-controls')!)!
    const sectionsChevron = sectionsToggle.querySelector('svg.tabler-icon-chevron-right')
    expect(sectionsToggle).toHaveAttribute('aria-expanded', 'true')
    expect(sectionsPanel).toHaveAttribute('data-state', 'open')
    expect(sectionsChevron).toHaveClass('rotate-90', 'motion-reduce:transition-none')

    fireEvent.click(sectionsToggle)
    expect(sectionsToggle).toHaveAttribute('aria-expanded', 'false')
    expect(sectionsPanel).toHaveAttribute('data-state', 'closed')
    expect(sectionsPanel).toHaveAttribute('aria-hidden', 'true')
    expect(sectionsPanel).toHaveClass(
      'grid-rows-[0fr]',
      'transition-[grid-template-rows]',
      'motion-reduce:transition-none',
    )
    expect(sectionsChevron).not.toHaveClass('rotate-90')

    fireEvent.click(sectionsToggle)
    expect(sectionsToggle).toHaveAttribute('aria-expanded', 'true')
    expect(sectionsPanel).toHaveAttribute('data-state', 'open')
  })

  it('renders fallback-capable capabilities in browser fallback', async () => {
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

    const mainButton = await screen.findByRole('button', { name: 'Main action' })
    fireEvent.click(mainButton)
    expect(screen.getByTestId('button-press-counts')).toHaveTextContent('main 1')
    fireEvent.click(screen.getByRole('button', { name: 'Secondary action' }))
    expect(screen.getByTestId('button-press-counts')).toHaveTextContent('secondary 1')
    expect(screen.getByTestId('controls-state')).toHaveTextContent(/main fallback visible/)

    fireEvent.click(screen.getByRole('switch', { name: 'Acquire host main and secondary buttons' }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Main action' })).not.toBeInTheDocument())

    expect(screen.getByRole('button', { name: 'Impact' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Share link' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Scan QR' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Request phone' })).toBeDisabled()
    expect(screen.getByRole('switch', { name: 'Request closing confirmation' })).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: 'Lifecycle ready' }))
    expect(screen.getByTestId('lifecycle-status')).toHaveTextContent('Lifecycle ready() called')

    fireEvent.click(screen.getByRole('button', { name: 'Ask confirmation' }))
    const dialog = await screen.findByRole('dialog', { name: 'Confirm' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Confirm' }))
    await waitFor(() => expect(screen.getByTestId('dialog-result')).toHaveTextContent('Confirm returned true'))

    expect(screen.getByTestId('storage-scope-storage')).toHaveAttribute('data-source', 'browser-fallback')
    expect(screen.getByTestId('storage-source-storage')).toHaveTextContent('Source: browser-fallback · available')
    expect(screen.getByTestId('storage-limits-storage')).toHaveTextContent('Limits: No documented limits')
    expect(screen.getByTestId('storage-scope-cloudStorage')).toHaveAttribute('data-available', 'false')
    expect(screen.getByTestId('storage-source-secureStorage')).toHaveTextContent('unavailable')

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.getByTestId('storage-status')).toHaveAttribute('data-outcome', 'success'))
    expect(screen.getByTestId('storage-status')).toHaveTextContent(
      'Saved "minis-playground-note" in storage; read-after-write matched.',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Read' }))
    await waitFor(() =>
      expect(screen.getByTestId('storage-status')).toHaveTextContent(
        'Read "minis-playground-note": Hello from the Minis playground',
      ),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await waitFor(() =>
      expect(screen.getByTestId('storage-status')).toHaveTextContent('Removed "minis-playground-note" from storage.'),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Read' }))
    await waitFor(() =>
      expect(screen.getByTestId('storage-status')).toHaveTextContent('"minis-playground-note" is not set in storage.'),
    )

    // Invalid key (empty) surfaces an explicit failed outcome and error message.
    fireEvent.change(screen.getByLabelText('Storage key'), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.getByTestId('storage-status')).toHaveAttribute('data-outcome', 'failed'))
    expect(screen.getByTestId('storage-status')).toHaveTextContent('Storage key must be a non-empty string')

    fireEvent.change(screen.getByLabelText('Storage scope'), { target: { value: 'cloudStorage' } })
    await waitFor(() => expect(screen.getByTestId('storage-status')).toHaveAttribute('data-outcome', 'unsupported'))
    expect(screen.getByText('cloudStorage is unavailable on this host.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Read' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Remove' })).toBeDisabled()

    // Dialog outcomes: alert acknowledgement, confirm cancel and confirm choice.
    fireEvent.click(screen.getByRole('button', { name: 'Show alert' }))
    const alertDialog = await screen.findByRole('dialog', { name: 'Alert' })
    fireEvent.click(within(alertDialog).getByRole('button', { name: 'OK' }))
    await waitFor(() => expect(screen.getByTestId('dialog-result')).toHaveTextContent('Alert acknowledged'))

    fireEvent.click(screen.getByRole('button', { name: 'Ask confirmation' }))
    const confirmDialog = await screen.findByRole('dialog', { name: 'Confirm' })
    fireEvent.click(within(confirmDialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.getByTestId('dialog-result')).toHaveTextContent('Confirm returned false'))

    fireEvent.click(screen.getByRole('button', { name: 'Show choices' }))
    const choiceDialog = await screen.findByRole('dialog', { name: 'Choose an option' })
    fireEvent.click(within(choiceDialog).getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(screen.getByTestId('dialog-result')).toHaveTextContent('Show returned discard'))
  })

  it('animates the mobile controls panel open and closed with inert content, focus restore and breakpoint changes', async () => {
    const media = installMatchMedia(false)
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    const shell = screen.getByTestId('playground-controls-shell')
    const toggle = screen.getByRole('button', { name: 'Show controls' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveAttribute('aria-controls', 'playground-controls')
    expect(toggle.querySelector('svg[aria-hidden="true"]')).toHaveClass('tabler-icon-adjustments')
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(shell).toHaveClass(
      'fixed',
      'inset-x-0',
      'z-20',
      'grid-rows-[0fr]',
      'opacity-0',
      'transition-[grid-template-rows,opacity]',
      'motion-reduce:transition-none',
      'lg:sticky',
      'lg:z-auto',
      'lg:transition-none',
      'lg:block',
      'lg:opacity-100',
    )
    expect(shell).toHaveClass(
      'max-h-[calc(100dvh-var(--minis-safe-top,0px)-var(--minis-size-control-lg)-1px-var(--minis-space-2)-var(--minis-space-4))]',
    )
    expect(shell).not.toHaveClass('playground-sidebar-reveal')
    expect(shell).not.toHaveClass('lg:overflow-y-auto')
    const panel = screen.getByTestId('playground-controls-panel')
    expect(panel).toHaveClass('min-h-0', 'overflow-y-auto', 'overscroll-contain')
    expect(panel.parentElement).not.toHaveClass('overflow-y-auto')
    expect(shell.parentElement).not.toHaveClass('transition-[gap]')
    expect(screen.queryByRole('complementary', { name: 'Playground controls' })).not.toBeInTheDocument()

    fireEvent.click(toggle)
    expect(toggle).toHaveAccessibleName('Hide controls')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle.querySelector('svg[aria-hidden="true"]')).toHaveClass('tabler-icon-x')
    expect(shell).not.toHaveAttribute('aria-hidden')
    expect(shell).not.toHaveAttribute('inert')
    expect(shell).toHaveClass('grid-rows-[1fr]', 'opacity-100')
    const controls = screen.getByRole('complementary', { name: 'Playground controls' })
    expect(controls).toHaveClass('bg-surface', 'shadow-elevated', 'rounded-surface')
    const homeLink = within(controls).getByRole('link', {
      name: 'Home',
    })
    homeLink.focus()
    expect(homeLink).toHaveFocus()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(toggle).toHaveAccessibleName('Show controls')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(shell).toHaveClass('grid-rows-[0fr]', 'opacity-0')
    expect(toggle).toHaveFocus()

    fireEvent.click(toggle)
    const showcaseLink = within(screen.getByRole('complementary', { name: 'Playground controls' })).getByRole('link', {
      name: 'Showcase',
    })
    showcaseLink.focus()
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

    act(() => media.set(true))
    expect(shell).not.toHaveAttribute('aria-hidden')
    expect(shell).not.toHaveAttribute('inert')
    expect(shell).toHaveClass('lg:block', 'lg:opacity-100', 'lg:transition-none')
    const desktopLink = within(screen.getByRole('complementary', { name: 'Playground controls' })).getByRole('link', {
      name: 'Home',
    })
    desktopLink.focus()
    act(() => media.set(false))
    expect(shell).toHaveAttribute('aria-hidden', 'true')
    expect(shell).toHaveAttribute('inert')
    expect(toggle).toHaveFocus()
    act(() => media.set(true))
    expect(shell).not.toHaveAttribute('aria-hidden')
    expect(shell).not.toHaveAttribute('inert')
  })

  it('has no desktop route transition CSS and relies on the narrow-only library presets', () => {
    const playgroundStyles = readFileSync(resolve('apps/playground/src/styles.css'), 'utf8')
    expect(playgroundStyles).toContain("@import '@macrox-pro/minis/styles.css';")
    expect(playgroundStyles).not.toContain('playground-route-enter-desktop')
    expect(playgroundStyles).not.toContain('playground-route-exit-desktop')
    expect(playgroundStyles).not.toContain('@keyframes')
    expect(playgroundStyles).not.toContain('@media')
    expect(playgroundStyles).not.toContain('translateY')
    expect(playgroundStyles).not.toContain('translateX')
    expect(playgroundStyles).not.toContain('minis-slide')
    expect(playgroundStyles).not.toContain('.playground-sidebar-reveal')
  })

  it('exercises native features and controls with mock host previews', async () => {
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

    fireEvent.change(screen.getByLabelText('Storage scope'), { target: { value: 'cloudStorage' } })
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(screen.getByTestId('storage-status')).toHaveTextContent(
        'Saved "minis-playground-note" in cloudStorage; read-after-write matched.',
      ),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Read' }))
    await waitFor(() =>
      expect(screen.getByTestId('storage-status')).toHaveTextContent(
        'Read "minis-playground-note": Hello from the Minis playground',
      ),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await waitFor(() =>
      expect(screen.getByTestId('storage-status')).toHaveTextContent(
        'Removed "minis-playground-note" from cloudStorage.',
      ),
    )

    fireEvent.change(screen.getByLabelText('Storage scope'), { target: { value: 'secureStorage' } })
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(screen.getByTestId('storage-status')).toHaveTextContent(
        'Saved "minis-playground-note" in secureStorage; read-after-write matched.',
      ),
    )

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
