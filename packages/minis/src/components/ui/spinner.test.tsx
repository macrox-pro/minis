import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Spinner } from './spinner'

describe('Spinner', () => {
  it('exposes a status role with a default accessible name or custom content', () => {
    const { container, getByRole, rerender } = render(<Spinner />)
    expect(getByRole('status', { name: 'Loading' })).toBeInTheDocument()
    expect(container.querySelector('[data-slot="spinner-ring"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="spinner"] svg')).not.toBeNull()

    rerender(<Spinner>Syncing</Spinner>)
    expect(getByRole('status')).toHaveTextContent('Syncing')
    expect(getByRole('status')).not.toHaveAttribute('aria-label', 'Loading')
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
      <Spinner center={<span data-testid="center">×</span>}>
        <span data-testid="custom-ring">Custom</span>
      </Spinner>,
    )
    const status = getByRole('status')
    expect(status).toHaveTextContent('Custom')
    expect(container.querySelector('[data-testid="custom-ring"]')).toBeInTheDocument()
    expect(container.querySelector('[data-slot="spinner-ring"]')).toBeNull()
    expect(container.querySelector('[data-slot="spinner-center"]')).toBeNull()
    expect(status).not.toHaveAttribute('aria-label')
  })

  it('lets the caller override the status name and hide the spinner as decoration', () => {
    const { getByRole, rerender } = render(<Spinner center={<span>×</span>} aria-label="Syncing" />)
    expect(getByRole('status', { name: 'Syncing' })).toBeInTheDocument()

    rerender(<Spinner aria-hidden="true" center={<span>×</span>} />)
    expect(getByRole('status', { hidden: true })).toHaveAttribute('aria-hidden', 'true')
  })
})
