import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Banner, bannerVariants } from './banner'

describe('Banner', () => {
  it('renders div with data-slot banner, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Banner ref={ref} id="x" className="text-muted-foreground">
        Action
      </Banner>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'banner')
    expect(el).toHaveTextContent('Action')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(bannerVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('defaults to content and applies promo', () => {
    const { container: def } = render(<Banner>Action</Banner>)
    expect((def.firstElementChild as HTMLElement).className).toBe(bannerVariants({ variant: 'content' }))
    const { container } = render(<Banner variant="promo">Action</Banner>)
    expect((container.firstElementChild as HTMLElement).className).toBe(bannerVariants({ variant: 'promo' }))
  })

  it('renders Telegram-style slots', () => {
    const { container } = render(
      <Banner before="Icon" header="Title" subheader="Subtitle" description="Copy" background="Fill">
        Action
      </Banner>,
    )
    const root = container.firstElementChild as HTMLElement
    expect(root.querySelector('[data-slot="banner-background"]')).toHaveTextContent('Fill')
    expect(root.querySelector('[data-slot="banner-before"]')).toHaveTextContent('Icon')
    expect(root.querySelector('[data-slot="banner-header"]')).toHaveTextContent('Title')
    expect(root.querySelector('[data-slot="banner-subheader"]')).toHaveTextContent('Subtitle')
    expect(root.querySelector('[data-slot="banner-description"]')).toHaveTextContent('Copy')
    expect(root.querySelector('[data-slot="banner-content"]')).toHaveTextContent('Action')
  })

  it('closes from the close button', () => {
    const onClose = vi.fn()
    const { getByRole } = render(<Banner onClose={onClose}>Action</Banner>)
    fireEvent.click(getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes through an icon button named Close', () => {
    const onClose = vi.fn()
    const { getByRole } = render(<Banner onClose={onClose}>Action</Banner>)
    const close = getByRole('button', { name: 'Close' })

    expect(close).toHaveAttribute('data-slot', 'banner-close')
    expect(close.querySelector('svg')).not.toBeNull()

    fireEvent.click(close)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
