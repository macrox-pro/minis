import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { CircularProgress } from './circular-progress'

describe('CircularProgress', () => {
  it('renders a determinate progressbar with normalized ARIA and a top-starting arc', () => {
    const ref = createRef<HTMLDivElement>()
    const { container, getByRole, rerender } = render(<CircularProgress ref={ref} aria-label="Upload" value={25} />)
    const root = getByRole('progressbar', { name: 'Upload' })
    expect(root).toHaveAttribute('data-slot', 'circular-progress')
    expect(ref.current).toBe(root)
    expect(root).toHaveAttribute('aria-valuemin', '0')
    expect(root).toHaveAttribute('aria-valuemax', '100')
    expect(root).toHaveAttribute('aria-valuenow', '25')

    const svg = container.querySelector('[data-slot="circular-progress-indicator"]')!
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('focusable', 'false')
    expect(svg).toHaveAttribute('viewBox', '0 0 36 36')
    expect(svg.querySelectorAll('button, a, input, [tabindex]')).toHaveLength(0)

    const track = container.querySelector('[data-slot="circular-progress-track"]')!
    expect(track).toHaveAttribute('fill', 'none')

    const arc = container.querySelector('[data-slot="circular-progress-arc"]')!
    expect(arc).toHaveAttribute('stroke', 'currentColor')
    expect(arc).toHaveAttribute('fill', 'none')
    expect(arc).toHaveAttribute('pathLength', '100')
    expect(arc).toHaveAttribute('stroke-dasharray', '25 100')
    expect(arc).toHaveAttribute('transform', 'rotate(-90 18 18)')

    rerender(<CircularProgress aria-label="Upload" value={150} />)
    expect(getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuenow', '100')
    expect(arc).toHaveAttribute('stroke-dasharray', '100 100')

    rerender(<CircularProgress aria-label="Upload" value={-5} />)
    expect(getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuenow', '0')
    expect(arc).toHaveAttribute('stroke-dasharray', '0 100')

    rerender(<CircularProgress aria-label="Upload" value={Number.NaN} />)
    expect(getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuenow', '0')
    expect(arc).toHaveAttribute('stroke-dasharray', '0 100')

    rerender(<CircularProgress aria-label="Upload" max={0} value={7} />)
    expect(getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuemax', '100')
    expect(getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuenow', '7')
    expect(arc).toHaveAttribute('stroke-dasharray', '7 100')

    rerender(<CircularProgress aria-label="Upload" max={5} value={3} />)
    expect(getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuemax', '5')
    expect(getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuenow', '3')
    expect(arc).toHaveAttribute('stroke-dasharray', '60 100')
  })

  it('uses a default name, accepts a labelledby name and forwards aria-valuetext', () => {
    const { getByRole, rerender } = render(<CircularProgress value={10} />)
    expect(getByRole('progressbar', { name: 'Progress' })).toBeInTheDocument()

    rerender(<CircularProgress aria-label="Upload" aria-valuetext="10 of 100" value={10} />)
    expect(getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuetext', '10 of 100')

    rerender(
      <div>
        <span id="storage-label">Storage</span>
        <CircularProgress aria-labelledby="storage-label" value={10} />
      </div>,
    )
    const bar = getByRole('progressbar', { name: 'Storage' })
    expect(bar).toHaveAttribute('aria-labelledby', 'storage-label')
    expect(bar).not.toHaveAttribute('aria-label')
  })

  it('centers decorative children at every size without making them the indicator name', () => {
    const { container, rerender } = render(
      <CircularProgress aria-label="Upload" size="sm" value={50}>
        <span data-testid="center">50%</span>
      </CircularProgress>,
    )
    const root = container.querySelector('[data-slot="circular-progress"]')!
    expect(root).toHaveClass('size-control-sm')
    const content = container.querySelector('[data-slot="circular-progress-content"]')!
    expect(content).toHaveAttribute('aria-hidden', 'true')
    expect(content).not.toHaveAttribute('tabindex')
    expect(content.querySelector('[data-testid="center"]')).toHaveTextContent('50%')
    expect(content.querySelectorAll('button, a, input, [tabindex]')).toHaveLength(0)

    rerender(
      <CircularProgress aria-label="Upload" size="lg" value={50}>
        <svg aria-hidden="true" data-testid="icon" />
      </CircularProgress>,
    )
    expect(container.querySelector('[data-slot="circular-progress"]')).toHaveClass('size-control-lg')
    expect(container.querySelector('[data-testid="icon"]')).toBeInTheDocument()

    rerender(<CircularProgress aria-label="Upload" value={50} />)
    expect(container.querySelector('[data-slot="circular-progress-content"]')).toBeNull()
  })
})
