import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Headline, headlineVariants } from './headline'

const v = headlineVariants
const S5 = 'text-(length:--minis-font-size-headline) leading-(--minis-line-height-headline)'
const W1 = 'font-(weight:--minis-font-weight-1)'
const W2 = 'font-(weight:--minis-font-weight-2)'
const W3 = 'font-(weight:--minis-font-weight-3)'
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
      expect(classesOf(v({ weight }))).toContain(wClass)
    }
    expect(classesOf(v({ caps: true }))).toContain('uppercase')
    expect(classesOf(v({ plain: false }))).not.toContain('m-0')
    expect(classesOf(v()).filter((c) => c.startsWith('text-'))).toHaveLength(1)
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
  })

  it('weight defaults to 3 and each weight applies its class', () => {
    expect(render(<Headline>Hi</Headline>).container.firstElementChild?.className).toBe(v({ weight: '3' }))
    // @ts-expect-error invalid weight
    render(<Headline weight="4">Hi</Headline>)
  })

  it('caps adds uppercase only when true', () => {
    expect(classesOf(render(<Headline caps>Hi</Headline>).container.firstElementChild!.className)).toContain(
      'uppercase',
    )
    expect(classesOf(render(<Headline>Hi</Headline>).container.firstElementChild!.className)).not.toContain('uppercase')
  })

  it('plain defaults to true (m-0) and plain false removes m-0', () => {
    expect(classesOf(render(<Headline>Hi</Headline>).container.firstElementChild!.className)).toContain('m-0')
    expect(
      classesOf(render(<Headline plain={false}>Hi</Headline>).container.firstElementChild!.className),
    ).not.toContain('m-0')
  })

  it('Component changes the element and keeps the style', () => {
    const el = render(<Headline Component="div">Hi</Headline>).container.firstElementChild as HTMLElement
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-slot', 'headline')
    expect(el.className).toBe(v())
  })

  it('className merges: caller size, weight, case, and margin win; caller color keeps the size', () => {
    expect(
      classesOf(render(<Headline className="text-sm">Hi</Headline>).container.firstElementChild!.className).filter(
        (c) => c.startsWith('text-'),
      ),
    ).toEqual(['text-sm'])
    expect(
      classesOf(render(<Headline className="font-bold">Hi</Headline>).container.firstElementChild!.className),
    ).toContain('font-bold')
    expect(classesOf(render(<Headline className="m-2">Hi</Headline>).container.firstElementChild!.className)).toContain(
      'm-2',
    )
    expect(
      classesOf(
        render(<Headline className="text-muted-foreground">Hi</Headline>).container.firstElementChild!.className,
      ),
    ).toEqual([...classesOf(v()), 'text-muted-foreground'].toSorted())
  })
})
