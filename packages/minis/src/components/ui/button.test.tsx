import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Button, buttonVariants } from './button'

const v = buttonVariants

const BASE =
  'relative inline-flex items-center justify-center rounded-control font-(weight:--minis-font-weight-2) focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-(--minis-opacity-disabled) aria-disabled:opacity-(--minis-opacity-disabled) active:brightness-(--minis-pressed-brightness)'

const VARIANT = {
  primary:
    'bg-primary text-primary-foreground hover:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)] active:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)]',
  secondary:
    'bg-secondary text-foreground hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] active:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]',
  outline: 'border border-border bg-transparent text-foreground hover:bg-secondary active:bg-secondary',
  ghost: 'bg-transparent text-foreground hover:bg-secondary active:bg-secondary',
  destructive:
    'bg-destructive text-destructive-foreground hover:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)] active:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)]',
} as const

const SIZE = {
  sm: 'h-control-sm px-(--minis-padding-control-sm) gap-(--minis-gap-control-sm) [&_svg]:size-icon-sm text-(length:--minis-font-size-subheadline-2) leading-(--minis-line-height-subheadline-2)',
  md: 'h-control-md px-(--minis-padding-control-md) gap-(--minis-gap-control-md) [&_svg]:size-icon-md text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1)',
  lg: 'h-control-lg px-(--minis-padding-control-lg) gap-(--minis-gap-control-lg) [&_svg]:size-icon-lg text-(length:--minis-font-size-text) leading-(--minis-line-height-text)',
} as const

const FONT = {
  sm: {
    size: 'text-(length:--minis-font-size-subheadline-2)',
    leading: 'leading-(--minis-line-height-subheadline-2)',
  },
  md: {
    size: 'text-(length:--minis-font-size-subheadline-1)',
    leading: 'leading-(--minis-line-height-subheadline-1)',
  },
  lg: {
    size: 'text-(length:--minis-font-size-text)',
    leading: 'leading-(--minis-line-height-text)',
  },
} as const

const WEIGHT = 'font-(weight:--minis-font-weight-2)'

const HEIGHT = {
  sm: 'h-control-sm',
  md: 'h-control-md',
  lg: 'h-control-lg',
} as const

function cls(s: string) {
  return s.split(' ').filter(Boolean).toSorted()
}

function classesOf(className: string) {
  return className.split(' ').filter(Boolean).toSorted()
}

function expected(variant: keyof typeof VARIANT = 'primary', size: keyof typeof SIZE = 'md') {
  return [...cls(BASE), ...cls(VARIANT[variant]), ...cls(SIZE[size])].toSorted()
}

describe('Button', () => {
  it('outline is transparent', () => {
    const classes = v({ variant: 'outline' })

    expect(classes).toContain('bg-transparent')
    expect(classes).not.toContain('bg-background')
  })

  it('buttonVariants returns the approved classes for every variant and size', () => {
    expect(classesOf(v())).toEqual(expected())

    for (const variant of ['primary', 'secondary', 'outline', 'ghost', 'destructive'] as const) {
      for (const size of ['sm', 'md', 'lg'] as const) {
        expect(classesOf(v({ variant, size }))).toEqual(expected(variant, size))
      }
    }
  })

  it('renders button with data-slot button, children, native props, ref, and no variant attributes', () => {
    const ref = createRef<HTMLButtonElement>()
    const { container } = render(
      <Button ref={ref} id="x" aria-label="y">
        Hello
      </Button>,
    )
    const el = container.firstElementChild as HTMLButtonElement
    expect(el.tagName).toBe('BUTTON')
    expect(el).toHaveAttribute('data-slot', 'button')
    expect(el).toHaveAttribute('type', 'button')
    expect(el).toHaveTextContent('Hello')
    expect(el).toHaveAttribute('id', 'x')
    expect(el).toHaveAttribute('aria-label', 'y')
    expect(el.className).toBe(v())
    expect(ref.current).toBe(el)

    const { container: variants } = render(
      <Button variant="secondary" size="sm">
        Hi
      </Button>,
    )
    const variantEl = variants.firstElementChild as HTMLElement
    expect(variantEl.getAttribute('variant')).toBeNull()
    expect(variantEl.getAttribute('size')).toBeNull()

    // @ts-expect-error invalid variant
    render(<Button variant="link">Hi</Button>)
    // @ts-expect-error invalid size
    render(<Button size="xl">Hi</Button>)
  })

  it('stretched fills the container width', () => {
    const { container } = render(<Button stretched>Hi</Button>)
    const classes = classesOf((container.firstElementChild as HTMLElement).className)
    expect(classes).toContain('w-full')
    expect(classes).toContain('flex')
  })

  it('loading shows Spinner, sets aria-busy, and blocks clicks', () => {
    const onClick = vi.fn()
    const { container } = render(
      <Button loading onClick={onClick}>
        Hi
      </Button>,
    )
    const el = container.firstElementChild as HTMLButtonElement
    expect(el).toBeDisabled()
    expect(el).toHaveAttribute('aria-busy', 'true')
    const spinner = el.querySelector('[data-slot="spinner"]') as HTMLElement
    expect(spinner).not.toBeNull()
    expect(spinner.className).toContain('size-icon-md')
    expect(spinner.className).toContain('text-current')
    expect(spinner.className).toContain('[&_svg]:size-icon-md')
    fireEvent.click(el)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('primary applies the approved primary classes', () => {
    const { container } = render(<Button variant="primary">Hi</Button>)
    expect(classesOf((container.firstElementChild as HTMLElement).className)).toEqual(expected('primary'))
  })

  it('secondary applies the approved secondary classes', () => {
    const { container } = render(<Button variant="secondary">Hi</Button>)
    expect(classesOf((container.firstElementChild as HTMLElement).className)).toEqual(expected('secondary'))
  })

  it('outline applies the approved outline classes', () => {
    const { container } = render(<Button variant="outline">Hi</Button>)
    expect(classesOf((container.firstElementChild as HTMLElement).className)).toEqual(expected('outline'))
  })

  it('ghost applies the approved ghost classes', () => {
    const { container } = render(<Button variant="ghost">Hi</Button>)
    expect(classesOf((container.firstElementChild as HTMLElement).className)).toEqual(expected('ghost'))
  })

  it('destructive applies the approved destructive classes', () => {
    const { container } = render(<Button variant="destructive">Hi</Button>)
    expect(classesOf((container.firstElementChild as HTMLElement).className)).toEqual(expected('destructive'))
  })

  it('size sm applies the approved sm classes', () => {
    const { container } = render(<Button size="sm">Hi</Button>)
    const classes = classesOf((container.firstElementChild as HTMLElement).className)
    expect(classes).toEqual(expected('primary', 'sm'))
    expect(classes).toContain(HEIGHT.sm)
    expect(classes).toContain('px-(--minis-padding-control-sm)')
    expect(classes).toContain('gap-(--minis-gap-control-sm)')
    expect(classes).toContain('[&_svg]:size-icon-sm')
    expect(classes).not.toContain(HEIGHT.md)
    expect(classes).not.toContain(HEIGHT.lg)
    expect(classes).toContain(FONT.sm.size)
    expect(classes).toContain(FONT.sm.leading)
    expect(classes).not.toContain(FONT.md.size)
    expect(classes).not.toContain(FONT.md.leading)
    expect(classes).not.toContain(FONT.lg.size)
    expect(classes).not.toContain(FONT.lg.leading)
    expect(classes).toContain(WEIGHT)
  })

  it('size defaults to md and applies the approved md classes', () => {
    const { container } = render(<Button>Hi</Button>)
    const classes = classesOf((container.firstElementChild as HTMLElement).className)
    expect(classes).toEqual(expected('primary', 'md'))
    expect(classes).toContain(HEIGHT.md)
    expect(classes).toContain('px-(--minis-padding-control-md)')
    expect(classes).toContain('gap-(--minis-gap-control-md)')
    expect(classes).toContain('[&_svg]:size-icon-md')
    expect(classes).not.toContain(HEIGHT.sm)
    expect(classes).not.toContain(HEIGHT.lg)
    expect(classes).toContain(FONT.md.size)
    expect(classes).toContain(FONT.md.leading)
    expect(classes).not.toContain(FONT.sm.size)
    expect(classes).not.toContain(FONT.sm.leading)
    expect(classes).not.toContain(FONT.lg.size)
    expect(classes).not.toContain(FONT.lg.leading)
    expect(classes).toContain(WEIGHT)
  })

  it('size lg applies the approved lg classes', () => {
    const { container } = render(<Button size="lg">Hi</Button>)
    const classes = classesOf((container.firstElementChild as HTMLElement).className)
    expect(classes).toEqual(expected('primary', 'lg'))
    expect(classes).toContain(HEIGHT.lg)
    expect(classes).toContain('px-(--minis-padding-control-lg)')
    expect(classes).toContain('gap-(--minis-gap-control-lg)')
    expect(classes).toContain('[&_svg]:size-icon-lg')
    expect(classes).not.toContain(HEIGHT.sm)
    expect(classes).not.toContain(HEIGHT.md)
    expect(classes).toContain(FONT.lg.size)
    expect(classes).toContain(FONT.lg.leading)
    expect(classes).not.toContain(FONT.sm.size)
    expect(classes).not.toContain(FONT.sm.leading)
    expect(classes).not.toContain(FONT.md.size)
    expect(classes).not.toContain(FONT.md.leading)
    expect(classes).toContain(WEIGHT)
  })

  it('before renders the before slot and omitted before renders none', () => {
    const { container: withBefore } = render(<Button before="icon">Hi</Button>)
    const root = withBefore.firstElementChild as HTMLElement
    const slot = root.querySelector('[data-slot="button-before"]')
    expect(slot).not.toBeNull()
    expect(slot).toHaveTextContent('icon')
    expect(slot?.className).toBe('')
    expect(root.firstElementChild).toBe(slot)
    expect(root.textContent).toBe('iconHi')

    const { container: omitted } = render(<Button>Hi</Button>)
    expect((omitted.firstElementChild as HTMLElement).querySelector('[data-slot="button-before"]')).toBeNull()
  })

  it('after renders the after slot and omitted after renders none', () => {
    const { container: withAfter } = render(<Button after="icon">Hi</Button>)
    const root = withAfter.firstElementChild as HTMLElement
    const slot = root.querySelector('[data-slot="button-after"]')
    expect(slot).not.toBeNull()
    expect(slot).toHaveTextContent('icon')
    expect(slot?.className).toBe('')
    expect(root.lastElementChild).toBe(slot)
    expect(root.textContent).toBe('Hiicon')

    const { container: omitted } = render(<Button>Hi</Button>)
    expect((omitted.firstElementChild as HTMLElement).querySelector('[data-slot="button-after"]')).toBeNull()
  })

  it('icon size class is on descendant svg through the root recipe', () => {
    const { container } = render(
      <Button
        before={
          <svg aria-hidden="true">
            <circle cx="8" cy="8" r="6" />
          </svg>
        }
      >
        Hi
      </Button>,
    )
    const root = container.firstElementChild as HTMLElement
    expect(classesOf(root.className)).toContain('[&_svg]:size-icon-md')
    const slot = root.querySelector('[data-slot="button-before"]') as HTMLElement
    expect(slot.className).toBe('')
    expect(slot.querySelector('svg')?.getAttribute('class')).toBeNull()
  })

  it('Component changes the element and keeps the style', () => {
    const { container } = render(
      <Button Component="a" href="#button">
        Hi
      </Button>,
    )
    const el = container.firstElementChild as HTMLAnchorElement
    expect(el.tagName).toBe('A')
    expect(el).toHaveAttribute('data-slot', 'button')
    expect(el).not.toHaveAttribute('type')
    expect(el).toHaveAttribute('href', '#button')
    expect(el.className).toBe(v())
  })

  it('disabled is forwarded and a click does not fire onClick', () => {
    const onClick = vi.fn()
    const { container } = render(
      <Button disabled onClick={onClick}>
        Hi
      </Button>,
    )
    const el = container.firstElementChild as HTMLButtonElement
    expect(el).toBeDisabled()
    expect(classesOf(el.className)).toContain('disabled:opacity-(--minis-opacity-disabled)')
    expect(classesOf(el.className)).not.toContain('opacity-50')
    fireEvent.click(el)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('disabled anchor sets aria-disabled, blocks click navigation, and keeps the disabled visual', () => {
    window.location.hash = ''
    const onClick = vi.fn()
    const { container } = render(
      <Button Component="a" href="#button" disabled onClick={onClick}>
        Hi
      </Button>,
    )
    const el = container.firstElementChild as HTMLAnchorElement
    expect(el).toHaveAttribute('aria-disabled', 'true')
    expect(el).not.toHaveAttribute('disabled')
    expect(el).toHaveAttribute('href', '#button')
    expect(el.className).toBe(v())
    expect(classesOf(el.className)).toContain('aria-disabled:opacity-(--minis-opacity-disabled)')
    fireEvent.click(el)
    expect(onClick).not.toHaveBeenCalled()
    expect(window.location.hash).not.toBe('#button')
  })

  it('click and Enter activate the enabled button', () => {
    const onClick = vi.fn()
    const { container } = render(<Button onClick={onClick}>Hi</Button>)
    const el = container.firstElementChild as HTMLButtonElement
    fireEvent.click(el)
    expect(onClick).toHaveBeenCalledTimes(1)
    el.focus()
    fireEvent.keyDown(el, { key: 'Enter' })
    expect(onClick).toHaveBeenCalled()
  })

  it('recipe includes the approved focus-visible ring classes', () => {
    expect(classesOf(v())).toContain('focus-visible:ring-2')
    expect(classesOf(v())).toContain('focus-visible:ring-ring')
  })

  it('recipe includes the approved hover fill and active brightness classes', () => {
    expect(classesOf(v({ variant: 'primary' }))).toEqual(
      expect.arrayContaining([
        'hover:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)]',
        'active:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)]',
        'active:brightness-(--minis-pressed-brightness)',
      ]),
    )
    expect(classesOf(v({ variant: 'secondary' }))).toEqual(
      expect.arrayContaining([
        'hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]',
        'active:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]',
        'active:brightness-(--minis-pressed-brightness)',
      ]),
    )
    expect(classesOf(v({ variant: 'outline' }))).toEqual(
      expect.arrayContaining([
        'hover:bg-secondary',
        'active:bg-secondary',
        'active:brightness-(--minis-pressed-brightness)',
      ]),
    )
    expect(classesOf(v({ variant: 'ghost' }))).toEqual(
      expect.arrayContaining([
        'hover:bg-secondary',
        'active:bg-secondary',
        'active:brightness-(--minis-pressed-brightness)',
      ]),
    )
    expect(classesOf(v({ variant: 'destructive' }))).toEqual(
      expect.arrayContaining([
        'hover:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)]',
        'active:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)]',
        'active:brightness-(--minis-pressed-brightness)',
      ]),
    )
  })

  it('className merges: caller background, label color, padding, and gap win; caller height and descendant svg size currently do not replace the token utilities through cn', () => {
    const { container: bg } = render(<Button className="bg-secondary">Hi</Button>)
    const bgClasses = classesOf((bg.firstElementChild as HTMLElement).className)
    expect(bgClasses).toContain('bg-secondary')
    expect(bgClasses).not.toContain('bg-primary')

    const { container: color } = render(<Button className="text-foreground">Hi</Button>)
    const colorClasses = classesOf((color.firstElementChild as HTMLElement).className)
    expect(colorClasses).toContain('text-foreground')
    expect(colorClasses).not.toContain('text-primary-foreground')

    const { container: padding } = render(<Button className="px-4">Hi</Button>)
    const paddingClasses = classesOf((padding.firstElementChild as HTMLElement).className)
    expect(paddingClasses).toContain('px-4')
    expect(paddingClasses).not.toContain('px-(--minis-padding-control-md)')

    const { container: gap } = render(<Button className="gap-2">Hi</Button>)
    const gapClasses = classesOf((gap.firstElementChild as HTMLElement).className)
    expect(gapClasses).toContain('gap-2')
    expect(gapClasses).not.toContain('gap-(--minis-gap-control-md)')

    const { container: height } = render(<Button className="h-10">Hi</Button>)
    const heightClasses = classesOf((height.firstElementChild as HTMLElement).className)
    expect(heightClasses).toContain('h-control-md')
    expect(heightClasses).toContain('h-10')

    const { container: svg } = render(<Button className="[&_svg]:size-icon-lg">Hi</Button>)
    const svgClasses = classesOf((svg.firstElementChild as HTMLElement).className)
    expect(svgClasses).toContain('[&_svg]:size-icon-md')
    expect(svgClasses).toContain('[&_svg]:size-icon-lg')
  })

  it('root has no nested typography data-slot', () => {
    const { container } = render(<Button>Hi</Button>)
    const root = container.firstElementChild as HTMLElement
    expect(root.querySelector('[data-slot="text"]')).toBeNull()
    expect(root.querySelector('[data-slot="subheadline"]')).toBeNull()
    expect(root.querySelector('[data-slot="headline"]')).toBeNull()
    expect(root.querySelector('[data-slot="title"]')).toBeNull()
    expect(root.querySelector('[data-slot="large-title"]')).toBeNull()
    expect(root.querySelector('[data-slot="caption"]')).toBeNull()
  })
})
