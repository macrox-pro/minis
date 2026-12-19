import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Progress, progressVariants } from './progress'

describe('Progress', () => {
  it('renders progress with data-slot progress, className, native props, and ref', () => {
    const ref = createRef<HTMLProgressElement>()
    const { container } = render(
      <Progress ref={ref} id="x" className="text-muted-foreground">
        40%
      </Progress>,
    )
    const el = container.firstElementChild as HTMLProgressElement
    expect(el.tagName).toBe('PROGRESS')
    expect(el).toHaveAttribute('data-slot', 'progress')
    expect(el).toHaveTextContent('40%')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(progressVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })
})
