import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Skeleton, skeletonVariants } from './skeleton'
import { Default } from './skeleton.stories'

describe('Skeleton', () => {
  it('renders div with data-slot skeleton, className, native props, and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Skeleton ref={ref} id="x" className="text-muted-foreground">
        Skeleton
      </Skeleton>,
    )
    const el = container.firstElementChild as HTMLDivElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'skeleton')
    expect(el).toHaveTextContent('Skeleton')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(skeletonVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
    expect(el).toHaveAttribute('aria-hidden', 'true')
  })

  it('renders the Storybook Default loading state with avatar, title, and text lines', () => {
    const renderStory = Default.render
    expect(renderStory).toBeTypeOf('function')
    const { container } = render(<>{renderStory?.({}, {} as never)}</>)
    expect(container.querySelector('[data-slot="avatar"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="title"]')).not.toBeNull()
    expect(container.querySelectorAll('[data-slot="text"]').length).toBeGreaterThan(2)
    expect(container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(3)
    expect(container.querySelector('.rounded-full')).not.toBeNull()
    const line = [...container.querySelectorAll('[data-slot="skeleton"]')].find((node) =>
      (node as HTMLElement).className.includes('h-4'),
    ) as HTMLElement
    expect(line.style.minHeight).toBe('0px')
  })
})
