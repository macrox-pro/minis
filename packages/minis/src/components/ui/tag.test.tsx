import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Tag, tagVariants } from './tag'

describe('Tag', () => {
  it('renders span with data-slot tag, className, native props, and ref', () => {
    const ref = createRef<HTMLSpanElement>()
    const { container } = render(
      <Tag ref={ref} id="x" className="text-muted-foreground">
        News
      </Tag>,
    )
    const el = container.firstElementChild as HTMLSpanElement
    expect(el.tagName).toBe('SPAN')
    expect(el).toHaveAttribute('data-slot', 'tag')
    expect(el).toHaveTextContent('News')
    expect(el).toHaveAttribute('id', 'x')
    expect(el.className).toBe(tagVariants({ className: 'text-muted-foreground' }))
    expect(ref.current).toBe(el)
  })

  it('size defaults to md and each size applies its class', () => {
    const { container: def } = render(<Tag>News</Tag>)
    expect((def.firstElementChild as HTMLElement).className).toBe(tagVariants({ size: 'md' }))
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(<Tag size={size}>News</Tag>)
      expect((container.firstElementChild as HTMLElement).className).toBe(tagVariants({ size }))
    }
  })

  it('renders before and after slots', () => {
    const { container } = render(
      <Tag before="Tag" after="Close">
        News
      </Tag>,
    )
    expect(container.querySelector('[data-slot="tag-before"]')).toHaveTextContent('Tag')
    expect(container.querySelector('[data-slot="tag-after"]')).toHaveTextContent('Close')
  })

  it('applies the adorned gap and icon size classes per size from the recipe', () => {
    const gaps = {
      sm: 'gap-(--minis-gap-control-sm)',
      md: 'gap-(--minis-gap-control-md)',
      lg: 'gap-(--minis-gap-control-lg)',
    } as const
    const icons = {
      sm: '[&_svg]:size-icon-sm',
      md: '[&_svg]:size-icon-md',
      lg: '[&_svg]:size-icon-lg',
    } as const

    for (const size of ['sm', 'md', 'lg'] as const) {
      const { container } = render(
        <Tag size={size} before="Tag">
          News
        </Tag>,
      )
      const el = container.firstElementChild as HTMLElement
      expect(el.className).toBe(tagVariants({ size, adorned: true }))
      expect(el.className).toContain(gaps[size])
      expect(el.className).toContain(icons[size])
    }
  })
})
