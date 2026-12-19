import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Text, textVariants } from './text'

const v = textVariants
const S8 = 'text-(length:--minis-font-size-text) leading-(--minis-line-height-text)'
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

describe('Text', () => {
  it('textVariants returns the approved classes for every weight and caps value and always includes m-0', () => {
    expect(classesOf(v())).toEqual([...cls(S8), ...cls(W3), 'm-0'].toSorted())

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
    expect(classesOf(v({ weight: '1' }))).toContain('m-0')

    const textClasses = classesOf(v()).filter((c) => c.startsWith('text-'))
    expect(textClasses).toHaveLength(1)
    expect(['font-sans', 'font-serif', 'font-mono'].some((f) => classesOf(v()).includes(f))).toBe(false)
    for (const c of classesOf(v())) {
      if (c.includes('font-weight')) {
        expect(WEIGHT_CLASSES).toContain(c as (typeof WEIGHT_CLASSES)[number])
        expect(c).not.toMatch(/font-weight-text/)
      }
    }
  })

  it('renders span with data-slot text, children, native props, ref, and no variant attributes', () => {
    const ref = createRef<HTMLSpanElement>()
    const { container } = render(
      <Text ref={ref} id="x" aria-label="y">
        Hello
      </Text>,
    )
    const el = container.firstElementChild as HTMLSpanElement
    expect(el.tagName).toBe('SPAN')
    expect(el).toHaveAttribute('data-slot', 'text')
    expect(el).toHaveTextContent('Hello')
    expect(el).toHaveAttribute('id', 'x')
    expect(el).toHaveAttribute('aria-label', 'y')
    expect(el.className).toBe(v())
    expect(ref.current).toBe(el)

    const { container: variants } = render(
      <Text weight="1" caps>
        Hi
      </Text>,
    )
    const variantEl = variants.firstElementChild as HTMLElement
    expect(variantEl.getAttribute('weight')).toBeNull()
    expect(variantEl.getAttribute('caps')).toBeNull()
    expect(variantEl.getAttribute('plain')).toBeNull()
    expect(variantEl.getAttribute('level')).toBeNull()
  })

  it('weight defaults to 3 and each weight applies its class', () => {
    const { container: def } = render(<Text>Hi</Text>)
    expect((def.firstElementChild as HTMLElement).className).toBe(v({ weight: '3' }))

    const { container: w1 } = render(<Text weight="1">Hi</Text>)
    expect((w1.firstElementChild as HTMLElement).className).toBe(v({ weight: '1' }))

    const { container: w2 } = render(<Text weight="2">Hi</Text>)
    expect((w2.firstElementChild as HTMLElement).className).toBe(v({ weight: '2' }))

    const { container: w3 } = render(<Text weight="3">Hi</Text>)
    expect((w3.firstElementChild as HTMLElement).className).toBe(v({ weight: '3' }))

    // @ts-expect-error invalid weight
    render(<Text weight="4">Hi</Text>)
  })

  it('caps adds uppercase only when true', () => {
    const { container: caps } = render(<Text caps>Hi</Text>)
    expect(classesOf((caps.firstElementChild as HTMLElement).className)).toContain('uppercase')

    const { container: noCaps } = render(<Text>Hi</Text>)
    expect(classesOf((noCaps.firstElementChild as HTMLElement).className)).not.toContain('uppercase')

    const { container: falseCaps } = render(<Text caps={false}>Hi</Text>)
    expect(classesOf((falseCaps.firstElementChild as HTMLElement).className)).not.toContain('uppercase')
  })

  it('always plain: m-0 present and no plain prop', () => {
    expect(classesOf(render(<Text>Hi</Text>).container.firstElementChild!.className)).toContain('m-0')
    // @ts-expect-error Text has no plain prop
    render(<Text plain={false}>Hi</Text>)
  })

  it('Component changes the element and keeps the style', () => {
    const { container } = render(<Text Component="p">Hi</Text>)
    const el = container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('P')
    expect(el).toHaveAttribute('data-slot', 'text')
    expect(el.className).toBe(v())
  })

  it('className merges: caller size, weight, case, and margin win; caller color keeps the size', () => {
    const { container: sm } = render(<Text className="text-sm">Hi</Text>)
    expect(classesOf((sm.firstElementChild as HTMLElement).className).filter((c) => c.startsWith('text-'))).toEqual([
      'text-sm',
    ])

    const { container: bold } = render(<Text className="font-bold">Hi</Text>)
    const boldClasses = classesOf((bold.firstElementChild as HTMLElement).className)
    expect(boldClasses).not.toContain(W1)
    expect(boldClasses).not.toContain(W2)
    expect(boldClasses).not.toContain(W3)
    expect(boldClasses).toContain('font-bold')

    const { container: margin } = render(<Text className="m-2">Hi</Text>)
    const marginClasses = classesOf((margin.firstElementChild as HTMLElement).className)
    expect(marginClasses).toContain('m-2')
    expect(marginClasses).not.toContain('m-0')

    const { container: color } = render(<Text className="text-muted-foreground">Hi</Text>)
    expect(classesOf((color.firstElementChild as HTMLElement).className)).toEqual(
      [...classesOf(v()), 'text-muted-foreground'].toSorted(),
    )
  })
})
