import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Headline, headlineVariants } from './headline'

const v = headlineVariants
const S5 = 'text-(length:--minis-font-size-headline) leading-(--minis-line-height-headline)'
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

describe('Headline', () => {
  it('headlineVariants returns the approved classes for every weight, caps, and plain value', () => {
    expect(classesOf(v())).toEqual([...cls(S5), ...cls(W3), 'm-0'].toSorted())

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
        expect(c).not.toMatch(/font-weight-headline/)
      }
    }
  })

  it('renders h5 with data-slot headline, children, native props, ref, and no variant attributes', () => {
    const ref = createRef<HTMLHeadingElement>()
    const { container } = render(
      <Headline ref={ref} id="x" aria-label="y">
        Hello
      </Headline>,
    )
    const el = container.firstElementChild as HTMLHeadingElement
    expect(el.tagName).toBe('H5')
    expect(el).toHaveAttribute('data-slot', 'headline')
    expect(el).toHaveTextContent('Hello')
    expect(el).toHaveAttribute('id', 'x')
    expect(el).toHaveAttribute('aria-label', 'y')
    expect(el.className).toBe(v())
    expect(ref.current).toBe(el)

    const { container: variants } = render(
      <Headline weight="1" caps plain={false}>
        Hi
      </Headline>,
    )
    const variantEl = variants.firstElementChild as HTMLElement
    expect(variantEl.getAttribute('weight')).toBeNull()
    expect(variantEl.getAttribute('caps')).toBeNull()
    expect(variantEl.getAttribute('plain')).toBeNull()
    expect(variantEl.getAttribute('level')).toBeNull()
  })

  it('weight defaults to 3 and each weight applies its class', () => {
    const { container: def } = render(<Headline>Hi</Headline>)
    expect((def.firstElementChild as HTMLElement).className).toBe(v({ weight: '3' }))

    const { container: w1 } = render(<Headline weight="1">Hi</Headline>)
    expect((w1.firstElementChild as HTMLElement).className).toBe(v({ weight: '1' }))

    const { container: w2 } = render(<Headline weight="2">Hi</Headline>)
    expect((w2.firstElementChild as HTMLElement).className).toBe(v({ weight: '2' }))

    const { container: w3 } = render(<Headline weight="3">Hi</Headline>)
    expect((w3.firstElementChild as HTMLElement).className).toBe(v({ weight: '3' }))

    // @ts-expect-error invalid weight
    render(<Headline weight="4">Hi</Headline>)
  })

  it('caps adds uppercase only when true', () => {
    const { container: caps } = render(<Headline caps>Hi</Headline>)
    expect(classesOf((caps.firstElementChild as HTMLElement).className)).toContain('uppercase')

    const { container: noCaps } = render(<Headline>Hi</Headline>)
    expect(classesOf((noCaps.firstElementChild as HTMLElement).className)).not.toContain('uppercase')

    const { container: falseCaps } = render(<Headline caps={false}>Hi</Headline>)
    expect(classesOf((falseCaps.firstElementChild as HTMLElement).className)).not.toContain('uppercase')
  })

  it('plain defaults to true (m-0) and plain false removes m-0', () => {
    const { container: def } = render(<Headline>Hi</Headline>)
    expect(classesOf((def.firstElementChild as HTMLElement).className)).toContain('m-0')

    const { container: notPlain } = render(<Headline plain={false}>Hi</Headline>)
    expect(classesOf((notPlain.firstElementChild as HTMLElement).className)).not.toContain('m-0')
  })

  it('Component changes the element and keeps the style', () => {
    const { container } = render(<Headline Component="div">Hi</Headline>)
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'headline')
    expect(el.className).toBe(v())
  })

  it('className merges: caller size, weight, case, and margin win; caller color keeps the size', () => {
    const { container: sm } = render(<Headline className="text-sm">Hi</Headline>)
    expect(classesOf((sm.firstElementChild as HTMLElement).className).filter((c) => c.startsWith('text-'))).toEqual([
      'text-sm',
    ])

    const { container: bold } = render(<Headline className="font-bold">Hi</Headline>)
    const boldClasses = classesOf((bold.firstElementChild as HTMLElement).className)
    expect(boldClasses).not.toContain(W1)
    expect(boldClasses).not.toContain(W2)
    expect(boldClasses).not.toContain(W3)
    expect(boldClasses).toContain('font-bold')

    const { container: margin } = render(<Headline className="m-2">Hi</Headline>)
    const marginClasses = classesOf((margin.firstElementChild as HTMLElement).className)
    expect(marginClasses).toContain('m-2')
    expect(marginClasses).not.toContain('m-0')

    const { container: color } = render(<Headline className="text-muted-foreground">Hi</Headline>)
    expect(classesOf((color.firstElementChild as HTMLElement).className)).toEqual(
      [...classesOf(v()), 'text-muted-foreground'].toSorted(),
    )
  })
})
