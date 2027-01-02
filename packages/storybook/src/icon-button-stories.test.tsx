import { composeStories } from '@storybook/react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import * as iconButtonStories from '../.storybook/icon-button.stories'

const { Link } = composeStories(iconButtonStories)

describe('IconButton Link story', () => {
  it('uses local fragments and gives persistent preview feedback without changing URL or focus', () => {
    const initialUrl = window.location.href
    render(<Link />)

    const documentation = screen.getByRole('link', { name: 'Preview documentation link' })
    const settings = screen.getByRole('link', { name: 'Preview settings link' })
    const status = screen.getByRole('status')
    const documentationHref = documentation.getAttribute('href')
    const settingsHref = settings.getAttribute('href')

    expect(documentationHref).toMatch(/^#.+-documentation$/)
    expect(settingsHref).toMatch(/^#.+-settings$/)
    expect(documentationHref).not.toBe(settingsHref)
    expect(document.getElementById(documentationHref!.slice(1))).toBeInTheDocument()
    expect(document.getElementById(settingsHref!.slice(1))).toBeInTheDocument()
    expect(status).toHaveTextContent('No preview links activated. 0 activations.')

    documentation.focus()
    expect(fireEvent.click(documentation, { button: 0, detail: 1 })).toBe(false)
    expect(status).toHaveTextContent('Documentation preview activated. 1 activation. The URL stays in this preview.')
    expect(window.location.href).toBe(initialUrl)
    expect(document.activeElement).toBe(documentation)

    settings.focus()
    fireEvent.keyDown(settings, { key: 'Enter', code: 'Enter' })
    // Native anchor Enter activation dispatches a click with detail 0.
    expect(fireEvent.click(settings, { button: 0, detail: 0 })).toBe(false)
    expect(status).toHaveTextContent('Settings preview activated. 2 activations. The URL stays in this preview.')
    expect(window.location.href).toBe(initialUrl)
    expect(document.activeElement).toBe(settings)

    const middleActivation = new MouseEvent('auxclick', {
      bubbles: true,
      cancelable: true,
      button: 1,
      detail: 1,
    })
    expect(fireEvent(documentation, middleActivation)).toBe(false)
    expect(status).toHaveTextContent('Settings preview activated. 2 activations. The URL stays in this preview.')
    expect(window.location.href).toBe(initialUrl)
  })
})
