import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Timeline } from './timeline'
import type { TimelineItem } from './timeline'

describe('Timeline', () => {
  it('omits empty timestamps while rendering numeric zero', () => {
    const empty: TimelineItem = { title: 'Start', time: [false, null] }
    const zero: TimelineItem = { title: 'Start', time: 0 }
    const { container, rerender } = render(<Timeline items={[empty]} />)
    expect(container.querySelector('[data-slot="timeline-time"]')).toBeNull()

    rerender(<Timeline items={[zero]} />)
    expect(container.querySelector('[data-slot="timeline-time"]')).toHaveTextContent('0')
  })
})
