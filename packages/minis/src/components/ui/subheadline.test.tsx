import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Subheadline, subheadlineVariants } from './subheadline'

const v = subheadlineVariants
const S6 = 'text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1)'
const S7 = 'text-(length:--minis-font-size-subheadline-2) leading-(--minis-line-height-subheadline-2)'
const W1 = 'font-(weight:--minis-font-weight-1)'
const W2 = 'font-(weight:--minis-font-weight-2)'
const W3 = 'font-(weight:--minis-font-weight-3)'

const WEIGHT_CLASSES = [W1, W2, W3] as const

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

    for (const weight of ['1', '2', '3'] as const) {
      const wClass = weight === '1' ? W1 : weight === '2' ? W2 : W3
      const out = classesOf(v({ weight }))
      expect(out).toContain(wClass)
      for (const other of WEIGHT_CLASSES) {
        if (other !== wClass) expect(out).not.toContain(other)
      }
    }

    expect(classesOf(v({ caps: true }))).toContain('uppercase')
    expect(classesOf(v({ caps: false }))).toEqual(classesOf(v()))
    expect(classesOf(v({ plain: false }))).not.toContain('m-0')

    const textClasses = classesOf(v()).filter((c) => c.startsWith('text-'))
    expect(textClasses).toHaveLength(1)
    expect(['font-sans', 'font-serif', 'font-mono'].some((f) => classesOf(v()).includes(f))).toBe(false)
    for (const c of classesOf(v())) {
      if (c.includes('font-weight')) {
        expect(WEIGHT_CLASSES).toContain(c as (typeof WEIGHT_CLASSES)[number])
        expect(c).not.toMatch(/font-weight-subheadline/)
      }
    }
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
    expect(el).toHaveTextContent('Hello')
    expect(el).toHaveAttribute('id', 'x')
    expect(el).toHaveAttribute('aria-label', 'y')
    expect(el.className).toBe(v())
    expect(ref.current).toBe(el)

    const { container: variants } = render(
      <Subheadline weight="1" caps plain={false} level="2">
        Hi
      </Subheadline>,
    )
    const variantEl = variants.firstElementChild as HTMLElement
    expect(variantEl.getAttribute('weight')).toBeNull()
    expect(variantEl.getAttribute('caps')).toBeNull()
    expect(variantEl.getAttribute('plain')).toBeNull()
    expect(variantEl.getAttribute('level')).toBeNull()
  })

  it('level 2 applies the level 2 classes and keeps h6', () => {
    const { container } = render(<Subheadline level="2">Hi</Subheadline>)
    expect((container.firstElementChild as HTMLElement).tagName).toBe('H6')
    expect((container.firstElementChild as HTMLElement).className).toBe(v({ level: '2' }))
    // @ts-expect-error invalid level
    render(<Subheadline level="3">Hi</Subheadline>)
  })

  it('weight defaults to 3 and each weight applies its class', () => {
    const { container: def } = render(<Subheadline>Hi</Subheadline>)
    expect((def.firstElementChild as HTMLElement).className).toBe(v({ weight: '3' }))

    const { container: w1 } = render(<Subheadline weight="1">Hi</Subheadline>)
    expect((w1.firstElementChild as HTMLElement).className).toBe(v({ weight: '1' }))

    const { container: w2 } = render(<Subheadline weight="2">Hi</Subheadline>)
    expect((w2.firstElementChild as HTMLElement).className).toBe(v({ weight: '2' }))

    const { container: w3 } = render(<Subheadline weight="3">Hi</Subheadline>)
    expect((w3.firstElementChild as HTMLElement).className).toBe(v({ weight: '3' }))

    // @ts-expect-error invalid weight
    render(<Subheadline weight="4">Hi</Subheadline>)
  })

  it('caps adds uppercase only when true', () => {
    const { container: caps } = render(<Subheadline caps>Hi</Subheadline>)
    expect(classesOf((caps.firstElementChild as HTMLElement).className)).toContain('uppercase')

    const { container: noCaps } = render(<Subheadline>Hi</Subheadline>)
    expect(classesOf((noCaps.firstElementChild as HTMLElement).className)).not.toContain('uppercase')

    const { container: falseCaps } = render(<Subheadline caps={false}>Hi</Subheadline>)
    expect(classesOf((falseCaps.firstElementChild as HTMLElement).className)).not.toContain('uppercase')
  })

  it('plain defaults to true (m-0) and plain false removes m-0', () => {
    const { container: def } = render(<Subheadline>Hi</Subheadline>)
    expect(classesOf((def.firstElementChild as HTMLElement).className)).toContain('m-0')

    const { container: notPlain } = render(<Subheadline plain={false}>Hi</Subheadline>)
    expect(classesOf((notPlain.firstElementChild as HTMLElement).className)).not.toContain('m-0')
  })

  it('Component changes the element and keeps the level style', () => {
    const { container } = render(<Subheadline Component="p">Hi</Subheadline>)
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('P')
    expect(el).toHaveAttribute('data-slot', 'subheadline')
    expect(el.className).toBe(v())

    const { container: l2 } = render(
      <Subheadline level="2" Component="p">
        Hi
      </Subheadline>,
    )
    expect((l2.firstElementChild as HTMLElement).className).toBe(subheadlineVariants({ level: '2' }))
  })

  it('className merges: caller size, weight, case, and margin win; caller color keeps the size', () => {
    const { container: sm } = render(<Subheadline className="text-sm">Hi</Subheadline>)
    expect(classesOf((sm.firstElementChild as HTMLElement).className).filter((c) => c.startsWith('text-'))).toEqual([
      'text-sm',
    ])

    const { container: bold } = render(<Subheadline className="font-bold">Hi</Subheadline>)
    const boldClasses = classesOf((bold.firstElementChild as HTMLElement).className)
    expect(boldClasses).not.toContain(W1)
    expect(boldClasses).not.toContain(W2)
    expect(boldClasses).not.toContain(W3)
    expect(boldClasses).toContain('font-bold')

    const { container: margin } = render(<Subheadline className="m-2">Hi</Subheadline>)
    const marginClasses = classesOf((margin.firstElementChild as HTMLElement).className)
    expect(marginClasses).toContain('m-2')
    expect(marginClasses).not.toContain('m-0')

    const { container: color } = render(<Subheadline className="text-muted-foreground">Hi</Subheadline>)
    expect(classesOf((color.firstElementChild as HTMLElement).className)).toEqual(
      [...classesOf(v()), 'text-muted-foreground'].toSorted(),
    )
  })
})
