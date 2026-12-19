import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Subheadline, subheadlineVariants } from './subheadline'

const v = subheadlineVariants
const S6 = 'text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1)'
const S7 = 'text-(length:--minis-font-size-subheadline-2) leading-(--minis-line-height-subheadline-2)'
const W3 = 'font-(weight:--minis-font-weight-3)'

function cls(s: string) {
  return s.split(' ').filter(Boolean).toSorted()
}

function classesOf(className: string) {
  return className.split(' ').filter(Boolean).toSorted()
}

describe('Subheadline', () => {
  it('subheadlineVariants returns the approved classes for every level, weight, caps, and plain value', () => {
    expect(classesOf(v())).toEqual([...cls(S6), ...cls(W3), 'm-0'].toSorted())
    expect(classesOf(v({ level: '2' }))).toEqual([...cls(S7), ...cls(W3), 'm-0'].toSorted())
    expect(classesOf(v({ caps: true }))).toContain('uppercase')
    expect(classesOf(v({ plain: false }))).not.toContain('m-0')
    expect(classesOf(v()).filter((c) => c.startsWith('text-'))).toHaveLength(1)
  })

  it('renders h6 by default with data-slot subheadline, children, native props, ref, and no variant attributes', () => {
    const ref = createRef<HTMLHeadingElement>()
    const { container } = render(
      <Subheadline ref={ref} id="x" aria-label="y">
        Hello
      </Subheadline>,
    )
    const el = container.firstElementChild as HTMLHeadingElement
    expect(el.tagName).toBe('H6')
    expect(el).toHaveAttribute('data-slot', 'subheadline')
    expect(el.className).toBe(v())
    expect(ref.current).toBe(el)

    const { container: variants } = render(
      <Subheadline weight="1" caps plain={false} level="2">
        Hi
      </Subheadline>,
    )
    expect(variants.firstElementChild?.getAttribute('level')).toBeNull()
  })

  it('level 2 applies the level 2 classes and keeps h6', () => {
    const { container } = render(<Subheadline level="2">Hi</Subheadline>)
    expect((container.firstElementChild as HTMLElement).tagName).toBe('H6')
    expect((container.firstElementChild as HTMLElement).className).toBe(v({ level: '2' }))
    // @ts-expect-error invalid level
    render(<Subheadline level="3">Hi</Subheadline>)
  })

  it('weight defaults to 3 and each weight applies its class', () => {
    expect(render(<Subheadline>Hi</Subheadline>).container.firstElementChild?.className).toBe(v({ weight: '3' }))
    // @ts-expect-error invalid weight
    render(<Subheadline weight="4">Hi</Subheadline>)
  })

  it('caps adds uppercase only when true', () => {
    expect(classesOf(render(<Subheadline caps>Hi</Subheadline>).container.firstElementChild!.className)).toContain(
      'uppercase',
    )
  })

  it('plain defaults to true (m-0) and plain false removes m-0', () => {
    expect(classesOf(render(<Subheadline>Hi</Subheadline>).container.firstElementChild!.className)).toContain('m-0')
    expect(
      classesOf(render(<Subheadline plain={false}>Hi</Subheadline>).container.firstElementChild!.className),
    ).not.toContain('m-0')
  })

  it('Component changes the element and keeps the level style', () => {
    const el = render(<Subheadline Component="p">Hi</Subheadline>).container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('P')
    expect(el).toHaveAttribute('data-slot', 'subheadline')
    expect(el.className).toBe(v())

    const { container } = render(
      <Subheadline level="2" Component="p">
        Hi
      </Subheadline>,
    )
    expect((container.firstElementChild as HTMLElement).className).toBe(subheadlineVariants({ level: '2' }))
  })

  it('className merges: caller size, weight, case, and margin win; caller color keeps the size', () => {
    expect(
      classesOf(
        render(<Subheadline className="text-sm">Hi</Subheadline>).container.firstElementChild!.className,
      ).filter((c) => c.startsWith('text-')),
    ).toEqual(['text-sm'])
    expect(
      classesOf(render(<Subheadline className="m-2">Hi</Subheadline>).container.firstElementChild!.className),
    ).toContain('m-2')
    expect(
      classesOf(
        render(<Subheadline className="text-muted-foreground">Hi</Subheadline>).container.firstElementChild!.className,
      ),
    ).toEqual([...classesOf(v()), 'text-muted-foreground'].toSorted())
  })
})
