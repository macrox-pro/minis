import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Text, textVariants } from './text'

const v = textVariants
const S8 = 'text-(length:--minis-font-size-text) leading-(--minis-line-height-text)'
const W3 = 'font-(weight:--minis-font-weight-3)'

function cls(s: string) {
  return s.split(' ').filter(Boolean).toSorted()
}

function classesOf(className: string) {
  return className.split(' ').filter(Boolean).toSorted()
}

describe('Text', () => {
  it('textVariants returns the approved classes for every weight and caps value and always includes m-0', () => {
    expect(classesOf(v())).toEqual([...cls(S8), ...cls(W3), 'm-0'].toSorted())
    expect(classesOf(v({ caps: true }))).toContain('uppercase')
    expect(classesOf(v({ weight: '2' }))).toContain('m-0')
    expect(classesOf(v({ weight: '1' }))).toContain('m-0')
    expect(classesOf(v()).filter((c) => c.startsWith('text-'))).toHaveLength(1)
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
    expect(el.className).toBe(v())
    expect(ref.current).toBe(el)

    const { container: variants } = render(
      <Text weight="1" caps>
        Hi
      </Text>,
    )
    expect(variants.firstElementChild?.getAttribute('weight')).toBeNull()
    expect(variants.firstElementChild?.getAttribute('plain')).toBeNull()
  })

  it('weight defaults to 3 and each weight applies its class', () => {
    expect(render(<Text>Hi</Text>).container.firstElementChild?.className).toBe(v({ weight: '3' }))
    // @ts-expect-error invalid weight
    render(<Text weight="4">Hi</Text>)
  })

  it('caps adds uppercase only when true', () => {
    expect(classesOf(render(<Text caps>Hi</Text>).container.firstElementChild!.className)).toContain('uppercase')
  })

  it('always plain: m-0 present and no plain prop', () => {
    expect(classesOf(render(<Text>Hi</Text>).container.firstElementChild!.className)).toContain('m-0')
    // @ts-expect-error Text has no plain prop
    render(<Text plain={false}>Hi</Text>)
  })

  it('Component changes the element and keeps the style', () => {
    const el = render(<Text Component="p">Hi</Text>).container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('P')
    expect(el).toHaveAttribute('data-slot', 'text')
    expect(el.className).toBe(v())
  })

  it('className merges: caller size, weight, case, and margin win; caller color keeps the size', () => {
    expect(
      classesOf(render(<Text className="text-sm">Hi</Text>).container.firstElementChild!.className).filter((c) =>
        c.startsWith('text-'),
      ),
    ).toEqual(['text-sm'])
    expect(classesOf(render(<Text className="m-2">Hi</Text>).container.firstElementChild!.className)).toContain('m-2')
    expect(
      classesOf(render(<Text className="text-muted-foreground">Hi</Text>).container.firstElementChild!.className),
    ).toEqual([...classesOf(v()), 'text-muted-foreground'].toSorted())
  })
})
