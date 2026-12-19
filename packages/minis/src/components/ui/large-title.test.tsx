import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { LargeTitle, largeTitleVariants } from './large-title'

const v = largeTitleVariants

const S1 = 'text-(length:--minis-font-size-large-title) leading-(--minis-line-height-large-title)'
const W1 = 'font-(weight:--minis-font-weight-1)'
const W2 = 'font-(weight:--minis-font-weight-2)'
const W3 = 'font-(weight:--minis-font-weight-3)'

function cls(s: string) {
  return s.split(' ').filter(Boolean).toSorted()
}

function classesOf(className: string) {
  return className.split(' ').filter(Boolean).toSorted()
}

const WEIGHT_CLASSES = [W1, W2, W3] as const

describe('LargeTitle', () => {
  it('largeTitleVariants returns the approved classes for every weight, caps, and plain value', () => {
    expect(classesOf(v())).toEqual([...cls(S1), ...cls(W3), 'm-0'].toSorted())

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
    expect(classesOf(v({ plain: false }))).toEqual(classesOf(v()).filter((c) => c !== 'm-0'))

    const textClasses = classesOf(v()).filter((c) => c.startsWith('text-'))
    expect(textClasses).toHaveLength(1)
    expect(['font-sans', 'font-serif', 'font-mono'].some((f) => classesOf(v()).includes(f))).toBe(false)
    for (const c of classesOf(v())) {
      if (c.includes('font-weight')) {
        expect(WEIGHT_CLASSES).toContain(c as (typeof WEIGHT_CLASSES)[number])
        expect(c).not.toMatch(/font-weight-large-title/)
      }
    }
  })

  it('renders h1 with data-slot large-title, children, native props, ref, and no variant attributes', () => {
    const ref = createRef<HTMLHeadingElement>()
    const { container } = render(
      <LargeTitle ref={ref} id="x" aria-label="y">
        Hello
      </LargeTitle>,
    )
    const el = container.firstElementChild as HTMLHeadingElement
    expect(el.tagName).toBe('H1')
    expect(el).toHaveAttribute('data-slot', 'large-title')
    expect(el).toHaveTextContent('Hello')
    expect(el).toHaveAttribute('id', 'x')
    expect(el).toHaveAttribute('aria-label', 'y')
    expect(el.className).toBe(v())
    expect(ref.current).toBe(el)

    const { container: variants } = render(
      <LargeTitle weight="1" caps plain={false}>
        Hi
      </LargeTitle>,
    )
    const variantEl = variants.firstElementChild as HTMLElement
    expect(variantEl.getAttribute('weight')).toBeNull()
    expect(variantEl.getAttribute('caps')).toBeNull()
    expect(variantEl.getAttribute('plain')).toBeNull()
    expect(variantEl.getAttribute('level')).toBeNull()
  })

  it('weight defaults to 3 and each weight applies its class', () => {
    const { container: def } = render(<LargeTitle>Hi</LargeTitle>)
    expect((def.firstElementChild as HTMLElement).className).toBe(v({ weight: '3' }))

    const { container: w1 } = render(<LargeTitle weight="1">Hi</LargeTitle>)
    expect((w1.firstElementChild as HTMLElement).className).toBe(v({ weight: '1' }))

    const { container: w2 } = render(<LargeTitle weight="2">Hi</LargeTitle>)
    expect((w2.firstElementChild as HTMLElement).className).toBe(v({ weight: '2' }))

    // @ts-expect-error invalid weight
    render(<LargeTitle weight="4">Hi</LargeTitle>)
  })

  it('caps adds uppercase only when true', () => {
    const { container: caps } = render(<LargeTitle caps>Hi</LargeTitle>)
    expect(classesOf((caps.firstElementChild as HTMLElement).className)).toContain('uppercase')

    const { container: noCaps } = render(<LargeTitle>Hi</LargeTitle>)
    expect(classesOf((noCaps.firstElementChild as HTMLElement).className)).not.toContain('uppercase')

    const { container: falseCaps } = render(<LargeTitle caps={false}>Hi</LargeTitle>)
    expect(classesOf((falseCaps.firstElementChild as HTMLElement).className)).not.toContain('uppercase')
  })

  it('plain defaults to true (m-0) and plain false removes m-0', () => {
    const { container: def } = render(<LargeTitle>Hi</LargeTitle>)
    expect(classesOf((def.firstElementChild as HTMLElement).className)).toContain('m-0')

    const { container: notPlain } = render(<LargeTitle plain={false}>Hi</LargeTitle>)
    expect(classesOf((notPlain.firstElementChild as HTMLElement).className)).not.toContain('m-0')
  })

  it('Component changes the element and keeps the style', () => {
    const { container } = render(<LargeTitle Component="div">Hi</LargeTitle>)
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'large-title')
    expect(el.className).toBe(v())
  })

  it('className merges: caller size, weight, case, and margin win; caller color keeps the size', () => {
    const { container: sm } = render(<LargeTitle className="text-sm">Hi</LargeTitle>)
    const smClasses = classesOf((sm.firstElementChild as HTMLElement).className).filter((c) => c.startsWith('text-'))
    expect(smClasses).toEqual(['text-sm'])

    const { container: bold } = render(<LargeTitle className="font-bold">Hi</LargeTitle>)
    const boldClasses = classesOf((bold.firstElementChild as HTMLElement).className)
    expect(boldClasses).not.toContain(W1)
    expect(boldClasses).not.toContain(W2)
    expect(boldClasses).not.toContain(W3)
    expect(boldClasses).toContain('font-bold')

    const { container: margin } = render(<LargeTitle className="m-2">Hi</LargeTitle>)
    const marginClasses = classesOf((margin.firstElementChild as HTMLElement).className)
    expect(marginClasses).toContain('m-2')
    expect(marginClasses).not.toContain('m-0')

    const { container: color } = render(<LargeTitle className="text-muted-foreground">Hi</LargeTitle>)
    expect(classesOf((color.firstElementChild as HTMLElement).className)).toEqual(
      [...classesOf(v()), 'text-muted-foreground'].toSorted(),
    )
  })
})
