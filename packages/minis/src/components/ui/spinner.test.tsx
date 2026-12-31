import { createRef } from 'react'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Spinner } from './spinner'

describe('Spinner', () => {
  it('exposes a status role with a default accessible name or custom content', () => {
    const { container, getByRole, rerender } = render(<Spinner />)
    const status = getByRole('status', { name: 'Loading' })
    expect(status).toHaveClass('text-accent')
    expect(container.querySelector('[data-slot="spinner-ring"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="spinner"] svg')).not.toBeNull()

    rerender(<Spinner>Syncing</Spinner>)
    expect(getByRole('status')).toHaveTextContent('Syncing')
    expect(getByRole('status')).not.toHaveAttribute('aria-label', 'Loading')
  })

  it.each([
    {
      state: 'success' as const,
      label: 'Success',
      color: 'text-success',
      path: 'M3.5 8.5 6.5 11.5 12.5 4.5',
    },
    {
      state: 'error' as const,
      label: 'Error',
      color: 'text-destructive',
      path: 'M4 4l8 8M12 4l-8 8',
    },
  ])('renders the static $state glyph, semantic color, and status label', ({ state, label, color, path }) => {
    const { container, getByRole } = render(<Spinner state={state} />)
    const status = getByRole('status', { name: label })
    const glyph = container.querySelector('[data-slot="spinner-state-icon"]') as HTMLElement
    const svg = glyph.querySelector('svg') as SVGElement

    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toHaveClass(color)
    expect(container.querySelector('[data-slot="spinner-ring"]')).toBeNull()
    expect(container.querySelector('[data-slot="spinner-center"]')).toBeNull()
    expect(glyph).toHaveAttribute('aria-hidden', 'true')
    expect(glyph).toHaveClass('pointer-events-none', 'inline-flex', 'items-center', 'justify-center')
    expect(glyph.className).not.toContain('animate-')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveClass('size-full')
    expect(svg.querySelector('path')).toHaveAttribute('d', path)
  })

  it.each([
    { size: 'sm' as const, iconSize: 'size-icon-sm' },
    { size: 'md' as const, iconSize: 'size-icon-lg' },
    { size: 'lg' as const, iconSize: 'size-icon-lg' },
  ])('sizes the completion glyph wrapper for $size', ({ size, iconSize }) => {
    const { container } = render(<Spinner state="success" size={size} />)
    expect(container.querySelector('[data-slot="spinner-state-icon"]')).toHaveClass(iconSize)
  })

  it('uses stateIcon for completion, ignores it while loading, and leaves its label automatic', () => {
    const stateIcon = (
      <svg data-testid="state-icon" className="size-full">
        <circle />
      </svg>
    )
    const center = <span data-testid="center-icon">↑</span>
    const { container, getByRole, rerender } = render(<Spinner stateIcon={stateIcon} center={center} />)

    expect(getByRole('status', { name: 'Loading' })).toBeInTheDocument()
    expect(container.querySelector('[data-slot="spinner-ring"]')).toBeInTheDocument()
    expect(container.querySelector('[data-slot="spinner-center"]')).toHaveTextContent('↑')
    expect(container.querySelector('[data-testid="state-icon"]')).toBeNull()

    rerender(<Spinner state="success" stateIcon={stateIcon} center={center} />)
    const status = getByRole('status', { name: 'Success' })
    const glyph = container.querySelector('[data-slot="spinner-state-icon"]') as HTMLElement
    expect(glyph).toHaveAttribute('aria-hidden', 'true')
    expect(glyph.querySelector('[data-testid="state-icon"]')).toHaveClass('size-full')
    expect(container.querySelector('[data-slot="spinner-ring"]')).toBeNull()
    expect(container.querySelector('[data-slot="spinner-center"]')).toBeNull()
    expect(status).toHaveClass('text-success')
  })

  it.each([
    { state: 'loading' as const, color: 'muted' as const },
    { state: 'success' as const, color: 'muted' as const },
    { state: 'error' as const, color: 'primary' as const },
  ])('lets explicit $color color win for $state', ({ state, color }) => {
    const { getByRole } = render(<Spinner state={state} color={color} />)
    expect(getByRole('status')).toHaveClass(color === 'muted' ? 'text-muted-foreground' : 'text-primary')
  })

  it.each([
    { size: 'sm' as const, ringSize: 'size-icon-sm', centeredRingSize: 'size-control-sm' },
    { size: 'md' as const, ringSize: 'size-icon-lg', centeredRingSize: 'size-control-md' },
    { size: 'lg' as const, ringSize: 'size-icon-lg', centeredRingSize: 'size-control-lg' },
  ])(
    'keeps the $size no-center ring small and fills its centered control box',
    ({ size, ringSize, centeredRingSize }) => {
      const { container, getAllByRole } = render(
        <>
          <Spinner size={size} data-testid="plain-spinner" />
          <Spinner
            size={size}
            data-testid="centered-spinner"
            center={
              <svg data-testid="center-icon" className="size-3" aria-hidden="true">
                <circle />
              </svg>
            }
          />
        </>,
      )
      expect(getAllByRole('status', { name: 'Loading' })).toHaveLength(2)
      const plain = container.querySelector('[data-testid="plain-spinner"]') as HTMLElement
      const centeredRoot = container.querySelector('[data-testid="centered-spinner"]') as HTMLElement
      expect(plain).toHaveClass('relative', `size-control-${size}`)
      expect(centeredRoot).toHaveClass('relative', `size-control-${size}`)

      const plainRing = plain.querySelector('[data-slot="spinner-ring"]') as SVGElement
      const centeredRing = centeredRoot.querySelector('[data-slot="spinner-ring"]') as SVGElement
      expect(plainRing).toHaveClass('animate-spin', 'motion-reduce:animate-none', ringSize)
      expect(plainRing.querySelector('circle')).toHaveAttribute('r', '9')
      expect(plainRing.querySelector('path')).toHaveAttribute('d', 'M21 12a9 9 0 0 0-9-9')
      expect(centeredRing).toHaveClass('animate-spin', 'motion-reduce:animate-none', centeredRingSize)
      expect(centeredRing.querySelector('circle')).toHaveAttribute('r', '10')
      expect(centeredRing.querySelector('path')).toHaveAttribute('d', 'M22 12a10 10 0 0 0-10-10')

      const center = centeredRoot.querySelector('[data-slot="spinner-center"]') as HTMLElement
      expect(center).toHaveAttribute('aria-hidden', 'true')
      expect(center).not.toHaveAttribute('tabindex')
      expect(center).toHaveClass('pointer-events-none', 'absolute', 'inset-0', 'flex', 'items-center', 'justify-center')
      expect(center.className).not.toContain('animate-spin')
      expect(center.querySelector('[data-testid="center-icon"]')).toHaveClass('size-3')
    },
  )

  it('lets children replace the ring and win over center', () => {
    const { container, getByRole } = render(
      <Spinner
        state="success"
        stateIcon={
          <svg data-testid="state-icon">
            <circle />
          </svg>
        }
        center={<span data-testid="center">×</span>}
      >
        <span data-testid="custom-ring">Custom</span>
      </Spinner>,
    )
    const status = getByRole('status')
    expect(status).toHaveTextContent('Custom')
    expect(container.querySelector('[data-testid="custom-ring"]')).toBeInTheDocument()
    expect(container.querySelector('[data-slot="spinner-ring"]')).toBeNull()
    expect(container.querySelector('[data-slot="spinner-center"]')).toBeNull()
    expect(container.querySelector('[data-slot="spinner-state-icon"]')).toBeNull()
    expect(container.querySelector('[data-testid="state-icon"]')).toBeNull()
    expect(status).not.toHaveAttribute('aria-label')
  })

  it('lets the caller override the status name and hide the spinner as decoration', () => {
    const { getByRole, rerender } = render(<Spinner center={<span>×</span>} aria-label="Syncing" />)
    expect(getByRole('status', { name: 'Syncing' })).toBeInTheDocument()

    rerender(<Spinner aria-hidden="true" center={<span>×</span>} />)
    expect(getByRole('status', { hidden: true })).toHaveAttribute('aria-hidden', 'true')
  })

  it('keeps native status props and refs overridable in completion states', () => {
    const ref = createRef<HTMLSpanElement>()
    const { getByRole } = render(
      <Spinner ref={ref} state="error" aria-label="Sync failed" role="note" aria-live="off" />,
    )
    const status = getByRole('note', { name: 'Sync failed' })

    expect(status).toHaveAttribute('aria-label', 'Sync failed')
    expect(status).toHaveAttribute('aria-live', 'off')
    expect(ref.current).toBe(status)
  })
})
