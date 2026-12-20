import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Step, stepVariants } from './step'

describe('Step', () => {
  it('renders a progressbar of segmented steps', () => {
    const ref = createRef<HTMLDivElement>()
    const { container, getByRole } = render(
      <Step ref={ref} id="x" className="text-muted-foreground" count={4} progress={2} />,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el).toHaveAttribute('data-slot', 'step')
    expect(el.className).toBe(stepVariants({ className: 'text-muted-foreground' }))
    expect(getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')
    expect(el.querySelectorAll('[data-slot="step-item"]')).toHaveLength(4)
    expect(ref.current).toBe(el)
  })
})
