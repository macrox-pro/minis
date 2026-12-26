import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Progress, progressVariants } from './progress'

describe('Progress', () => {
  it('bounds rendered markers for large ranges while preserving accessible values', () => {
    const { container, getByRole } = render(<Progress variant="steps" max={1000000} value={250000} />)
    expect(container.querySelectorAll('[data-slot="progress-step"]')).toHaveLength(100)
    expect(getByRole('progressbar')).toHaveAttribute('aria-valuemax', '1000000')
    expect(getByRole('progressbar')).toHaveAttribute('aria-valuenow', '250000')
  })

  it('names the progress bar and respects an explicit label', () => {
    const { getByRole, rerender } = render(<Progress value={25} />)
    expect(getByRole('progressbar', { name: 'Progress' })).toBeInTheDocument()
    rerender(<Progress value={25} aria-label="Upload" />)
    expect(getByRole('progressbar', { name: 'Upload' })).toBeInTheDocument()
  })

  it('renders a progressbar with data-slot progress, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Progress ref={ref} id="x" className="text-muted-foreground" value={40} max={100} aria-label="Upload" />,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'progress')
    expect(el).toHaveAttribute('role', 'progressbar')
    expect(el).toHaveAttribute('aria-valuenow', '40')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(progressVariants().base({ className: 'text-muted-foreground' }))
    expect(el.querySelector('[data-slot="progress-fill"]')).toHaveStyle({ width: '40%' })
    expect(ref.current).toBe(el)
  })

  it('uses the success color when the bar is complete and accepts an explicit color', () => {
    const complete = render(<Progress value={100} max={100} aria-label="Upload" />)
    expect(complete.container.querySelector('[data-slot="progress-fill"]')).toHaveClass('bg-success')
    complete.unmount()
    const custom = render(<Progress value={100} max={100} color="#15803d" aria-label="Upload" />)
    expect(custom.container.querySelector('[data-slot="progress-fill"]')).toHaveStyle({
      backgroundColor: '#15803d',
    })
  })

  it('renders segmented steps from value and max and paints every segment when complete', () => {
    const partial = render(<Progress variant="steps" value={2} max={4} aria-label="Checkout" />)
    const root = partial.container.firstElementChild as HTMLDivElement
    expect(root).toHaveAttribute('aria-valuemax', '4')
    expect(root).toHaveAttribute('aria-valuenow', '2')
    const steps = root.querySelectorAll('[data-slot="progress-step"]')
    expect(steps).toHaveLength(4)
    expect(steps[0]).toHaveClass('bg-primary')
    expect(steps[1]).toHaveClass('bg-primary')
    expect(steps[2]).toHaveClass('bg-border')
    partial.unmount()

    const done = render(<Progress variant="steps" value={4} max={4} aria-label="Checkout" />)
    for (const step of done.container.querySelectorAll('[data-slot="progress-step"]')) {
      expect(step).toHaveClass('bg-success')
    }
  })

  it('keeps invalid numeric values out of the progressbar attributes', () => {
    const { getByRole } = render(<Progress value={Number.NaN} max={Infinity} />)
    const progress = getByRole('progressbar')
    expect(progress).toHaveAttribute('aria-valuenow', '0')
    expect(progress).toHaveAttribute('aria-valuemax', '100')
  })
  it('keeps the default name when an optional label is undefined', () => {
    const { getByRole } = render(<Progress aria-label={undefined} />)
    expect(getByRole('progressbar')).toHaveAccessibleName('Progress')
  })
})
