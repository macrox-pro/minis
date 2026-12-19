import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Caption, captionVariants } from './caption'

const v = captionVariants
const S9 = 'text-(length:--minis-font-size-caption-1) leading-(--minis-line-height-caption-1)'
const S10 = 'text-(length:--minis-font-size-caption-2) leading-(--minis-line-height-caption-2)'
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

describe('Caption', () => {
  it('captionVariants returns the approved classes for every level, weight, and caps value and always includes m-0', () => {
    expect(classesOf(v())).toEqual([...cls(S9), ...cls(W3), 'm-0'].toSorted())
    expect(classesOf(v({ level: '2' }))).toEqual([...cls(S10), ...cls(W3), 'm-0'].toSorted())

    for (const weight of ['1', '2', '3'] as const) {
      const wClass = weight === '1' ? W1 : weight === '2' ? W2 : W3
      const out = classesOf(v({ weight }))
      expect(out).toContain(wClass)
      expect(out).toContain('m-0')
      for (const other of WEIGHT_CLASSES) {
        if (other !== wClass) expect(out).not.toContain(other)
      }
    }

    expect(classesOf(v({ caps: true }))).toContain('uppercase')
    expect(classesOf(v({ caps: false }))).toEqual(classesOf(v()))

    const textClasses = classesOf(v()).filter((c) => c.startsWith('text-'))
    expect(textClasses).toHaveLength(1)
    expect(['font-sans', 'font-serif', 'font-mono'].some((f) => classesOf(v()).includes(f))).toBe(false)
    for (const c of classesOf(v())) {
      if (c.includes('font-weight')) {
        expect(WEIGHT_CLASSES).toContain(c as (typeof WEIGHT_CLASSES)[number])
        expect(c).not.toMatch(/font-weight-caption/)
      }
    }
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
    expect(el).toHaveTextContent('Hello')
    expect(el).toHaveAttribute('id', 'x')
    expect(el).toHaveAttribute('aria-label', 'y')
    expect(el.className).toBe(v())
    expect(ref.current).toBe(el)

    const { container: variants } = render(
      <Caption weight="1" caps level="2">
        Hi
      </Caption>,
    )
    const variantEl = variants.firstElementChild as HTMLElement
    expect(variantEl.getAttribute('weight')).toBeNull()
    expect(variantEl.getAttribute('caps')).toBeNull()
    expect(variantEl.getAttribute('plain')).toBeNull()
    expect(variantEl.getAttribute('level')).toBeNull()
  })

  it('level 2 applies the level 2 classes and keeps span', () => {
    const { container } = render(<Caption level="2">Hi</Caption>)
    expect((container.firstElementChild as HTMLElement).tagName).toBe('SPAN')
    expect((container.firstElementChild as HTMLElement).className).toBe(v({ level: '2' }))
    // @ts-expect-error invalid level
    render(<Caption level="3">Hi</Caption>)
  })

  it('weight defaults to 3 and each weight applies its class', () => {
    const { container: def } = render(<Caption>Hi</Caption>)
    expect((def.firstElementChild as HTMLElement).className).toBe(v({ weight: '3' }))

    const { container: w1 } = render(<Caption weight="1">Hi</Caption>)
    expect((w1.firstElementChild as HTMLElement).className).toBe(v({ weight: '1' }))

    const { container: w2 } = render(<Caption weight="2">Hi</Caption>)
    expect((w2.firstElementChild as HTMLElement).className).toBe(v({ weight: '2' }))

    const { container: w3 } = render(<Caption weight="3">Hi</Caption>)
    expect((w3.firstElementChild as HTMLElement).className).toBe(v({ weight: '3' }))

    // @ts-expect-error invalid weight
    render(<Caption weight="4">Hi</Caption>)
  })

  it('caps adds uppercase only when true', () => {
    const { container: caps } = render(<Caption caps>Hi</Caption>)
    expect(classesOf((caps.firstElementChild as HTMLElement).className)).toContain('uppercase')

    const { container: noCaps } = render(<Caption>Hi</Caption>)
    expect(classesOf((noCaps.firstElementChild as HTMLElement).className)).not.toContain('uppercase')

    const { container: falseCaps } = render(<Caption caps={false}>Hi</Caption>)
    expect(classesOf((falseCaps.firstElementChild as HTMLElement).className)).not.toContain('uppercase')
  })

  it('always plain: m-0 present and no plain prop', () => {
    expect(classesOf(render(<Caption>Hi</Caption>).container.firstElementChild!.className)).toContain('m-0')
    // @ts-expect-error Caption has no plain prop
    render(<Caption plain={false}>Hi</Caption>)
  })

  it('Component changes the element and keeps the level style', () => {
    const { container } = render(<Caption Component="p">Hi</Caption>)
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('P')
    expect(el).toHaveAttribute('data-slot', 'caption')
    expect(el.className).toBe(v())

    const { container: l2 } = render(
      <Caption level="2" Component="p">
        Hi
      </Caption>,
    )
    expect((l2.firstElementChild as HTMLElement).className).toBe(captionVariants({ level: '2' }))
  })

  it('className merges: caller size, weight, case, and margin win; caller color keeps the size', () => {
    const { container: sm } = render(<Caption className="text-sm">Hi</Caption>)
    expect(classesOf((sm.firstElementChild as HTMLElement).className).filter((c) => c.startsWith('text-'))).toEqual([
      'text-sm',
    ])

    const { container: bold } = render(<Caption className="font-bold">Hi</Caption>)
    const boldClasses = classesOf((bold.firstElementChild as HTMLElement).className)
    expect(boldClasses).not.toContain(W1)
    expect(boldClasses).not.toContain(W2)
    expect(boldClasses).not.toContain(W3)
    expect(boldClasses).toContain('font-bold')

    const { container: margin } = render(<Caption className="m-2">Hi</Caption>)
    const marginClasses = classesOf((margin.firstElementChild as HTMLElement).className)
    expect(marginClasses).toContain('m-2')
    expect(marginClasses).not.toContain('m-0')

    const { container: color } = render(<Caption className="text-muted-foreground">Hi</Caption>)
    expect(classesOf((color.firstElementChild as HTMLElement).className)).toEqual(
      [...classesOf(v()), 'text-muted-foreground'].toSorted(),
    )
  })
})
