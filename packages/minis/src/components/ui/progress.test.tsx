import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Progress, progressVariants } from './progress'

describe('Progress', () => {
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
    expect(el.className).toBe(progressVariants({ className: 'text-muted-foreground' }))
    expect(el.querySelector('[data-slot="progress-fill"]')).toHaveStyle({ width: '40%' })
    expect(ref.current).toBe(el)
  })
})
