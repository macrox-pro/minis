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
    expect(el.className).toBe(timelineVariants().base({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('renders ordered items with catalog type, centered markers, and wrapping copy', () => {
    const { container } = render(
      <Timeline
        items={[
          {
            title: 'Packed with a long title that should wrap',
            description: 'Warehouse note that is long enough to wrap onto another line in the text column.',
            time: '10:00',
            className: 'text-muted-foreground',
          },
          { title: 'Shipped' },
        ]}
      />,
    )
    expect(container.querySelector('[data-slot="timeline-title"]')).toHaveTextContent(
      'Packed with a long title that should wrap',
    )
    expect(container.querySelector('[data-slot="timeline-title"] [data-slot="text"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="timeline-time"] [data-slot="caption"]')).toHaveTextContent('10:00')
    expect(container.querySelector('[data-slot="timeline-description"] [data-slot="subheadline"]')).toHaveTextContent(
      'Warehouse note that is long enough to wrap onto another line in the text column.',
    )
    const marker = container.querySelector('[data-slot="timeline-marker"]') as HTMLElement
    expect(marker).not.toBeNull()
    expect(marker.className).toContain('size-2')
    expect(marker.querySelector('[data-slot="badge"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="timeline-connector"]')).not.toBeNull()
    expect(container.querySelectorAll('[data-slot="timeline-connector"]')).toHaveLength(1)
    expect(container.querySelector('[data-slot="timeline-item"]')).toHaveClass('text-muted-foreground')
  })

  it('anchors each marker to the first visible line and joins adjacent events', () => {
    const { container, queryByRole } = render(
      <Timeline
        items={[
          { title: 'Received', time: 0, description: 'At the depot' },
          { title: 'Packed', time: '' },
          { title: 'Shipped' },
        ]}
      />,
    )
    const rails = container.querySelectorAll('[data-slot="timeline-rail"]')
    expect(rails[0]).toHaveClass('leading-caption-1')
    expect(rails[0]).not.toHaveClass('before:bg-border')
    expect(rails[1]).toHaveClass('leading-text', 'before:bg-border')
    expect(rails[2]).toHaveClass('leading-text', 'before:bg-border')
    expect(container.querySelectorAll('[data-slot="timeline-time"]')).toHaveLength(1)
    expect(queryByRole('heading')).toBeNull()
  })

  it('places an icon inside the marker', () => {
    const { container } = render(
      <Timeline items={[{ title: 'Packed', icon: <svg data-testid="mark" viewBox="0 0 16 16" /> }]} />,
    )
    expect(container.querySelector('[data-slot="timeline-marker"] svg')).not.toBeNull()
    expect((container.querySelector('[data-slot="timeline-marker"]') as HTMLElement).className).toContain(
      'size-icon-md',
    )
  })
  it('uses the title baseline for an empty timestamp and keeps numeric zero', () => {
    const { container, rerender } = render(<Timeline items={[{ title: 'Start', time: [false, null] }]} />)
    expect(container.querySelector('[data-slot=timeline-rail]')).toHaveClass('leading-text')
    rerender(<Timeline items={[{ title: 'Start', time: 0 }]} />)
    expect(container.querySelector('[data-slot=timeline-rail]')).toHaveClass('leading-caption-1')
  })
})
