import { render } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Title, titleVariants } from './title'

const v = titleVariants

const S2 = 'text-(length:--minis-font-size-title-1) leading-(--minis-line-height-title-1)'
const S3 = 'text-(length:--minis-font-size-title-2) leading-(--minis-line-height-title-2)'
const S4 = 'text-(length:--minis-font-size-title-3) leading-(--minis-line-height-title-3)'
const W1 = 'font-(weight:--minis-font-weight-1)'
const W2 = 'font-(weight:--minis-font-weight-2)'
const W3 = 'font-(weight:--minis-font-weight-3)'

const WEIGHT_CLASSES = [W1, W2, W3] as const
const LEVEL_S: Record<'1' | '2' | '3', string> = { '1': S2, '2': S3, '3': S4 }

function cls(s: string) {
  return s.split(' ').filter(Boolean).toSorted()
}

function classesOf(className: string) {
  return className.split(' ').filter(Boolean).toSorted()
}

describe('Title', () => {
  it('titleVariants returns the approved classes for every level, weight, caps, and plain value', () => {
    expect(classesOf(v())).toEqual([...cls(S3), ...cls(W3), 'm-0'].toSorted())

    for (const level of ['1', '2', '3'] as const) {
      expect(classesOf(v({ level }))).toEqual([...cls(LEVEL_S[level]), ...cls(W3), 'm-0'].toSorted())
    }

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
        expect(c).not.toMatch(/font-weight-title/)
      }
    }
  })

  it('renders h3 by default with data-slot title, children, native props, ref, and no variant attributes', () => {
    const ref = createRef<HTMLHeadingElement>()
    const { container } = render(
      <Title ref={ref} id="x" aria-label="y">
        Hello
      </Title>,
    )
    const el = container.firstElementChild as HTMLHeadingElement
    expect(el.tagName).toBe('H3')
    expect(el).toHaveAttribute('data-slot', 'title')
    expect(el).toHaveTextContent('Hello')
    expect(el).toHaveAttribute('id', 'x')
    expect(el).toHaveAttribute('aria-label', 'y')
    expect(el.className).toBe(v())
    expect(ref.current).toBe(el)

    const { container: variants } = render(
      <Title weight="1" caps plain={false} level="1">
        Hi
      </Title>,
    )
    const variantEl = variants.firstElementChild as HTMLElement
    expect(variantEl.getAttribute('weight')).toBeNull()
    expect(variantEl.getAttribute('caps')).toBeNull()
    expect(variantEl.getAttribute('plain')).toBeNull()
    expect(variantEl.getAttribute('level')).toBeNull()
  })

  it('level 1 renders h2 and level 3 renders h4 with the matching classes', () => {
    const { container: l1 } = render(<Title level="1">Hi</Title>)
    expect((l1.firstElementChild as HTMLElement).tagName).toBe('H2')
    expect((l1.firstElementChild as HTMLElement).className).toBe(v({ level: '1' }))

    const { container: l3 } = render(<Title level="3">Hi</Title>)
    expect((l3.firstElementChild as HTMLElement).tagName).toBe('H4')
    expect((l3.firstElementChild as HTMLElement).className).toBe(v({ level: '3' }))

    type Level = NonNullable<ComponentProps<typeof Title>['level']>
    // @ts-expect-error invalid level
    const _invalidLevel: Level = '4'
    expect(_invalidLevel).toBe('4')
  })

  it('weight defaults to 3 and each weight applies its class', () => {
    const { container: def } = render(<Title>Hi</Title>)
    expect((def.firstElementChild as HTMLElement).className).toBe(v({ weight: '3' }))

    const { container: w1 } = render(<Title weight="1">Hi</Title>)
    expect((w1.firstElementChild as HTMLElement).className).toBe(v({ weight: '1' }))

    const { container: w2 } = render(<Title weight="2">Hi</Title>)
    expect((w2.firstElementChild as HTMLElement).className).toBe(v({ weight: '2' }))

    const { container: w3 } = render(<Title weight="3">Hi</Title>)
    expect((w3.firstElementChild as HTMLElement).className).toBe(v({ weight: '3' }))

    // @ts-expect-error invalid weight
    render(<Title weight="4">Hi</Title>)
  })

  it('caps adds uppercase only when true', () => {
    const { container: caps } = render(<Title caps>Hi</Title>)
    expect(classesOf((caps.firstElementChild as HTMLElement).className)).toContain('uppercase')

    const { container: noCaps } = render(<Title>Hi</Title>)
    expect(classesOf((noCaps.firstElementChild as HTMLElement).className)).not.toContain('uppercase')

    const { container: falseCaps } = render(<Title caps={false}>Hi</Title>)
    expect(classesOf((falseCaps.firstElementChild as HTMLElement).className)).not.toContain('uppercase')
  })

  it('plain defaults to true (m-0) and plain false removes m-0', () => {
    const { container: def } = render(<Title>Hi</Title>)
    expect(classesOf((def.firstElementChild as HTMLElement).className)).toContain('m-0')

    const { container: notPlain } = render(<Title plain={false}>Hi</Title>)
    expect(classesOf((notPlain.firstElementChild as HTMLElement).className)).not.toContain('m-0')
  })

  it('Component overrides the level tag and keeps the level style', () => {
    const { container } = render(<Title Component="div">Hi</Title>)
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'title')
    expect(el.className).toBe(v())

    const { container: l1 } = render(
      <Title level="1" Component="div">
        Hi
      </Title>,
    )
    expect((l1.firstElementChild as HTMLElement).className).toBe(titleVariants({ level: '1' }))
  })

  it('className merges: caller size, weight, case, and margin win; caller color keeps the size', () => {
    const { container: sm } = render(<Title className="text-sm">Hi</Title>)
    expect(classesOf((sm.firstElementChild as HTMLElement).className).filter((c) => c.startsWith('text-'))).toEqual([
      'text-sm',
    ])

    const { container: bold } = render(<Title className="font-bold">Hi</Title>)
    const boldClasses = classesOf((bold.firstElementChild as HTMLElement).className)
    expect(boldClasses).not.toContain(W1)
    expect(boldClasses).not.toContain(W2)
    expect(boldClasses).not.toContain(W3)
    expect(boldClasses).toContain('font-bold')

    const { container: margin } = render(<Title className="m-2">Hi</Title>)
    const marginClasses = classesOf((margin.firstElementChild as HTMLElement).className)
    expect(marginClasses).toContain('m-2')
    expect(marginClasses).not.toContain('m-0')

    const { container: color } = render(<Title className="text-muted-foreground">Hi</Title>)
    expect(classesOf((color.firstElementChild as HTMLElement).className)).toEqual(
      [...classesOf(v()), 'text-muted-foreground'].toSorted(),
    )
  })
})
