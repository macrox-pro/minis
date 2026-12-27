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
    expect(def.firstElementChild).toHaveClass('rounded-surface', 'bg-surface')
    const { container } = render(<Banner variant="promo">Action</Banner>)
    expect((container.firstElementChild as HTMLElement).className).toBe(bannerVariants({ variant: 'promo' }))
    expect(container.firstElementChild).toHaveClass('rounded-surface', 'bg-secondary')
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
  it('keeps the close action beside shrinkable wrapping text', () => {
    const { getByRole, container } = render(<Banner header={'long'.repeat(100)} onClose={vi.fn()} />)
    expect(container.querySelector('[data-slot=banner-content]')).toHaveClass('min-w-0', '[overflow-wrap:anywhere]')
    expect(getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })
  it.each(['promo', 'content'] as const)(
    'aligns the leading icon and close control with the first title line in %s',
    (variant) => {
      const { container, rerender } = render(
        <Banner
          variant={variant}
          before={<svg />}
          header="Header"
          subheader="Subheader"
          description="Details"
          onClose={vi.fn()}
        >
          Action
        </Banner>,
      )
      const slot = (name: string) => container.querySelector(`[data-slot="banner-${name}"]`)
      expect(container.firstElementChild).toHaveClass('p-space-4', 'gap-space-3')
      expect(slot('before')).toHaveClass('self-start', 'items-center', 'min-h-[var(--minis-line-height-title-2)]')
      expect(slot('close')).toHaveClass('mt-[calc((var(--minis-line-height-title-2)-var(--minis-size-control-sm))/2)]')
      expect(slot('copy')).toHaveClass('gap-space-1')
      expect(slot('content')).toHaveClass('gap-space-3')
      rerender(
        <Banner variant={variant} header={false} before={false}>
          Action
        </Banner>,
      )
      expect(slot('copy')).toBeNull()
      expect(slot('before')).toBeNull()
      expect(slot('content')).toHaveClass('gap-space-2')
    },
  )
})
