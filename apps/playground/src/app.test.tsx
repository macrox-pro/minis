import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import minisPackage from '../../../packages/minis/package.json'
import { stubMatchMedia } from '../../../packages/minis/src/testing/media'
import { App } from './app'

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

beforeEach(() => {
  visit('/')
})

afterEach(() => {
  cleanup()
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
    expect(screen.getByTestId('storage-scope-storage')).toHaveAttribute('data-source', 'browser-fallback')
    expect(screen.getByTestId('storage-source-storage')).toHaveTextContent('Source: browser-fallback · available')
    expect(screen.getByTestId('storage-limits-storage')).toHaveTextContent('Limits: No documented limits')
    expect(screen.getByTestId('storage-scope-cloudStorage')).toHaveAttribute('data-available', 'false')
    expect(screen.getByTestId('storage-source-secureStorage')).toHaveTextContent('unavailable')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'success'))
    expect(storageStatus()).toHaveTextContent('Saved "minis-playground-note" in storage; read-after-write matched.')
    fireEvent.click(screen.getByRole('button', { name: 'Read' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent('Read "minis-playground-note": Hello from the MINIS PLAYGROUND'),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await waitFor(() => expect(storageStatus()).toHaveTextContent('Removed "minis-playground-note" from storage.'))
    fireEvent.click(screen.getByRole('button', { name: 'Read' }))
    await waitFor(() => expect(storageStatus()).toHaveTextContent('"minis-playground-note" is not set in storage.'))
    fireEvent.change(screen.getByLabelText('Storage key'), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'failed'))
    expect(storageStatus()).toHaveTextContent('Storage key must be a non-empty string')
    fireEvent.change(screen.getByLabelText('Storage scope'), { target: { value: 'cloudStorage' } })
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'unsupported'))
    expect(screen.getByText('cloudStorage is unavailable on this host.')).toBeInTheDocument()
    for (const name of ['Save', 'Read', 'Remove']) expect(screen.getByRole('button', { name })).toBeDisabled()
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
    fireEvent.change(screen.getByLabelText('Storage scope'), { target: { value: 'cloudStorage' } })
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent(
        'Saved "minis-playground-note" in cloudStorage; read-after-write matched.',
      ),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Read' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent('Read "minis-playground-note": Hello from the MINIS PLAYGROUND'),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await waitFor(() => expect(storageStatus()).toHaveTextContent('Removed "minis-playground-note" from cloudStorage.'))
    fireEvent.change(screen.getByLabelText('Storage scope'), { target: { value: 'secureStorage' } })
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent(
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
