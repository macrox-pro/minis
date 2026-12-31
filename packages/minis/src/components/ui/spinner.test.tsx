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

  it('centers decorative content over the default ring without sizing caller icons', () => {
    const { container, getByRole } = render(
      <Spinner
        size="sm"
        center={
          <svg data-testid="center-icon" className="size-3" aria-hidden="true">
            <circle />
          </svg>
        }
      />,
    )
    expect(getByRole('status', { name: 'Loading' })).toBeInTheDocument()
    const root = container.querySelector('[data-slot="spinner"]') as HTMLElement
    expect(root).toHaveClass('relative', 'size-control-sm')
    const ring = container.querySelector('[data-slot="spinner-ring"]') as SVGElement
    expect(ring).toHaveClass('animate-spin', 'motion-reduce:animate-none', 'size-icon-sm')
    expect(root.className).not.toContain('[&_svg]:size')
    const center = container.querySelector('[data-slot="spinner-center"]') as HTMLElement
    expect(center).toHaveAttribute('aria-hidden', 'true')
    expect(center).not.toHaveAttribute('tabindex')
    expect(center).toHaveClass('pointer-events-none', 'absolute', 'inset-0', 'flex', 'items-center', 'justify-center')
    expect(center.className).not.toContain('animate-spin')
    const icon = center.querySelector('[data-testid="center-icon"]') as SVGElement
    expect(icon).toHaveClass('size-3')
  })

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
