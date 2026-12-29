import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { App } from './app'

function visit(path: string) {
  window.history.replaceState(null, '', path)
}

beforeEach(() => {
  visit('/')
})

afterEach(() => {
  cleanup()
  visit('/')
})

describe('playground sandbox', () => {
  it('updates scheme, preset and custom accent through MinisProvider', async () => {
    render(<App />)
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Minis Playground')

    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }))
    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-minis-theme', 'dark'))
    expect(screen.getByTestId('resolved-scheme')).toHaveTextContent('dark')

    const preset = screen.getByLabelText('Theme preset')
    fireEvent.change(preset, { target: { value: 'telegram-night' } })
    await waitFor(() =>
      expect(document.documentElement.style.getPropertyValue('--minis-override-background')).toBe('#17212b'),
    )

    fireEvent.change(screen.getByLabelText('Accent color'), { target: { value: '#ff0000' } })
    await waitFor(() =>
      expect(document.documentElement.style.getPropertyValue('--minis-override-primary')).toBe('#ff0000'),
    )
    expect(preset).toHaveValue('custom')

    fireEvent.click(screen.getByRole('button', { name: 'Reset accent' }))
    await waitFor(() => expect(preset).toHaveValue('host'))
    expect(document.documentElement.style.getPropertyValue('--minis-override-primary')).toBe('')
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

    fireEvent.click(screen.getByRole('tab', { name: 'Activity' }))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Opened showcase')
  })
})
