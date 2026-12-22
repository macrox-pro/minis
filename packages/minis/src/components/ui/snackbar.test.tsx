import { fireEvent, render } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Snackbar } from './snackbar'

function snackbars() {
  return [...document.querySelectorAll<HTMLElement>('[data-slot="snackbar"]')]
}

function SnackbarStack({ count }: { count: number }) {
  const [open, setOpen] = useState(() => Array.from({ length: count }, () => true))
  return (
    <>
      {open.map((isOpen, index) => (
        <Snackbar
          key={index}
          open={isOpen}
          duration={0}
          onOpenChange={(next) => setOpen((current) => current.map((value, item) => (item === index ? next : value)))}
        >
          {`Message ${index + 1}`}
        </Snackbar>
      ))}
    </>
  )
}

describe('Snackbar', () => {
  it('shows a status message and closes', () => {
    const onOpenChange = vi.fn()
    const { getByRole, getByText } = render(
      <Snackbar defaultOpen duration={0} onOpenChange={onOpenChange}>
        Saved
      </Snackbar>,
    )
    expect(getByRole('status')).toHaveAttribute('data-slot', 'snackbar')
    expect(getByText('Saved')).toBeInTheDocument()
    fireEvent.click(getByRole('button', { name: 'Close' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('renders the before slot', () => {
    const { getByRole } = render(
      <Snackbar defaultOpen duration={0} before="Done">
        Saved
      </Snackbar>,
    )
    expect(getByRole('status').querySelector('[data-slot="snackbar-before"]')).toHaveTextContent('Done')
  })

  it('closes through an icon button named Close', () => {
    const onOpenChange = vi.fn()
    const { getByRole } = render(
      <Snackbar defaultOpen duration={0} onOpenChange={onOpenChange}>
        Saved
      </Snackbar>,
    )
    const close = getByRole('button', { name: 'Close' })

    expect(close).toHaveAttribute('data-slot', 'snackbar-close')
    expect(close.querySelector('svg')).not.toBeNull()
    expect(getByRole('status').className).toContain('shadow-overlay')

    fireEvent.click(close)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('keeps a single open snackbar in front with its content visible', () => {
    const { getByRole } = render(
      <Snackbar defaultOpen duration={0}>
        Saved
      </Snackbar>,
    )
    const snackbar = getByRole('status')
    expect(snackbar).toHaveAttribute('data-front', 'true')
    expect(snackbar).toHaveAttribute('data-stack-index', '0')
    expect(snackbar).toHaveAttribute('data-visible', 'true')
    expect(snackbar.querySelector('[data-slot="snackbar-body"]')).toHaveTextContent('Saved')
  })

  it('puts the newest open snackbar in front and hides the content behind it', () => {
    render(<SnackbarStack count={2} />)
    const [older, newer] = snackbars()
    expect(older).toBeDefined()
    expect(newer).toBeDefined()
    expect(older).toHaveTextContent('Message 1')
    expect(newer).toHaveTextContent('Message 2')
    expect(newer).toHaveAttribute('data-front', 'true')
    expect(newer).toHaveAttribute('data-stack-index', '0')
    expect(older).toHaveAttribute('data-front', 'false')
    expect(older).toHaveAttribute('data-stack-index', '1')
    expect(older).toHaveAttribute('aria-hidden', 'true')
    expect(older).toHaveAttribute('inert')
    expect(older?.style.getPropertyValue('--snackbar-index')).toBe('1')
  })

  it('shows at most three snackbars and keeps later ones mounted', () => {
    render(<SnackbarStack count={4} />)
    const items = snackbars()
    expect(items).toHaveLength(4)
    expect(items[3]).toHaveAttribute('data-front', 'true')
    expect(items[2]).toHaveAttribute('data-visible', 'true')
    expect(items[1]).toHaveAttribute('data-visible', 'true')
    expect(items[0]).toHaveAttribute('data-visible', 'false')
    expect(items[0]).toHaveAttribute('data-stack-index', '3')
  })

  it('restacks the remaining snackbars after the front snackbar closes', () => {
    const { getByRole } = render(<SnackbarStack count={3} />)
    fireEvent.click(getByRole('button', { name: 'Close' }))
    const openItems = snackbars().filter((item) => item.getAttribute('data-state') === 'open')
    expect(openItems).toHaveLength(2)
    const older = openItems.find((item) => item.textContent?.includes('Message 1'))
    const newer = openItems.find((item) => item.textContent?.includes('Message 2'))
    expect(older).toBeDefined()
    expect(newer).toBeDefined()
    expect(newer).toHaveAttribute('data-front', 'true')
    expect(newer).toHaveAttribute('data-stack-index', '0')
    expect(newer).not.toHaveAttribute('aria-hidden')
    expect(older).toHaveAttribute('data-front', 'false')
    expect(older).toHaveAttribute('data-stack-index', '1')
    expect(older).toHaveAttribute('aria-hidden', 'true')
    expect(older).toHaveAttribute('inert')
    expect(older?.style.getPropertyValue('--snackbar-index')).toBe('1')
  })
})
