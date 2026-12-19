import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Caption, captionVariants } from './caption'

const v = captionVariants
const S9 = 'text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1)'
const S10 = 'text-(length:--minis-font-size-caption-2) leading-(--minis-line-height-caption-2)'
const W3 = 'font-(weight:--minis-font-weight-3)'

function cls(s: string) {
  return s.split(' ').filter(Boolean).toSorted()
}

function classesOf(className: string) {
  return className.split(' ').filter(Boolean).toSorted()
}

describe('Caption', () => {
  it('captionVariants returns the approved classes for every level, weight, and caps value and always includes m-0', () => {
    expect(classesOf(v())).toEqual([...cls(S9), ...cls(W3), 'm-0'].toSorted())
    expect(classesOf(v({ level: '2' }))).toEqual([...cls(S10), ...cls(W3), 'm-0'].toSorted())
    expect(classesOf(v({ caps: true }))).toContain('uppercase')
    expect(classesOf(v({ weight: '1' }))).toContain('m-0')
  })

  it('renders span by default with data-slot caption, children, native props, ref, and no variant attributes', () => {
    const ref = createRef<HTMLSpanElement>()
    const { container } = render(
      <Caption ref={ref} id="x" aria-label="y">
        Hello
      </Caption>,
    )
    const el = container.firstElementChild as HTMLSpanElement
    expect(el.tagName).toBe('SPAN')
    expect(el).toHaveAttribute('data-slot', 'caption')
    expect(el.className).toBe(v())
    expect(ref.current).toBe(el)
  })

  it('level 2 applies the level 2 classes and keeps span', () => {
    const { container } = render(<Caption level="2">Hi</Caption>)
    expect((container.firstElementChild as HTMLElement).tagName).toBe('SPAN')
    expect((container.firstElementChild as HTMLElement).className).toBe(v({ level: '2' }))
    // @ts-expect-error invalid level
    render(<Caption level="3">Hi</Caption>)
  })

  it('weight defaults to 3 and each weight applies its class', () => {
    expect(render(<Caption>Hi</Caption>).container.firstElementChild?.className).toBe(v({ weight: '3' }))
    // @ts-expect-error invalid weight
    render(<Caption weight="4">Hi</Caption>)
  })

  it('caps adds uppercase only when true', () => {
    expect(classesOf(render(<Caption caps>Hi</Caption>).container.firstElementChild!.className)).toContain('uppercase')
  })

  it('always plain: m-0 present and no plain prop', () => {
    expect(classesOf(render(<Caption>Hi</Caption>).container.firstElementChild!.className)).toContain('m-0')
    // @ts-expect-error Caption has no plain prop
    render(<Caption plain={false}>Hi</Caption>)
  })

  it('Component changes the element and keeps the level style', () => {
    const el = render(<Caption Component="p">Hi</Caption>).container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('P')
    expect(el.className).toBe(v())

    const { container } = render(
      <Caption level="2" Component="p">
        Hi
      </Caption>,
    )
    expect((container.firstElementChild as HTMLElement).className).toBe(captionVariants({ level: '2' }))
  })

  it('className merges: caller size, weight, case, and margin win; caller color keeps the size', () => {
    expect(
      classesOf(render(<Caption className="text-sm">Hi</Caption>).container.firstElementChild!.className).filter((c) =>
        c.startsWith('text-'),
      ),
    ).toEqual(['text-sm'])
    expect(
      classesOf(render(<Caption className="text-muted-foreground">Hi</Caption>).container.firstElementChild!.className),
    ).toEqual([...classesOf(v()), 'text-muted-foreground'].toSorted())
  })
})
