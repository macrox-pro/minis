import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Timeline, timelineVariants } from './timeline'

describe('Timeline', () => {
  it('renders ol with data-slot timeline, className, native props, and ref', () => {
    const ref = createRef<HTMLOListElement>()
    const { container } = render(
      <Timeline ref={ref} id="x" className="text-muted-foreground">
        <li>Event</li>
      </Timeline>,
    )
    const el = container.firstElementChild as HTMLOListElement
    expect(el.tagName).toBe('OL')
    expect(el).toHaveAttribute('data-slot', 'timeline')
    expect(el).toHaveTextContent('Event')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(timelineVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('renders ordered items', () => {
    const { container } = render(<Timeline items={[{ title: 'Packed', description: 'Warehouse', time: '10:00' }]} />)
    expect(container.querySelector('[data-slot="timeline-title"]')).toHaveTextContent('Packed')
    expect(container.querySelector('[data-slot="timeline-time"]')).toHaveTextContent('10:00')
  })
})
