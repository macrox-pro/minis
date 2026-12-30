import { fireEvent, render } from '@testing-library/react'
import { Profiler, createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Button, buttonVariants } from './button'

const v = buttonVariants

const BASE =
  'relative inline-flex cursor-pointer items-center justify-center rounded-control font-weight-2 focus-visible:ring-2 focus-visible:ring-ring not-disabled:not-aria-disabled:active:brightness-pressed disabled:cursor-not-allowed aria-disabled:cursor-not-allowed disabled:opacity-disabled aria-disabled:opacity-disabled'

const VARIANT = {
  primary: 'bg-primary text-[color:var(--minis-button-foreground,var(--minis-primary-foreground))]',
  secondary: 'bg-secondary text-[color:var(--minis-button-foreground,var(--minis-foreground))]',
  outline: 'border border-border bg-transparent text-[color:var(--minis-button-foreground,var(--minis-foreground))]',
  ghost: 'bg-transparent text-[color:var(--minis-button-foreground,var(--minis-foreground))]',
  destructive: 'bg-destructive text-[color:var(--minis-button-foreground,var(--minis-destructive-foreground))]',
  gradient:
    'bg-[linear-gradient(var(--minis-button-gradient-deg,135deg),var(--minis-button-gradient-from,var(--minis-primary)),var(--minis-button-gradient-to,var(--minis-accent)))] text-[color:var(--minis-button-foreground,var(--minis-primary-foreground))]',
} as const

// The default 'auto' hover compound per variant: every class carries the
// enabled-state gate so disabled and aria-disabled controls show no feedback.
const GATE = 'not-disabled:not-aria-disabled'

const HOVER_AUTO = {
  primary: `${GATE}:hover:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)] ${GATE}:active:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)]`,
  secondary: `${GATE}:hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] ${GATE}:active:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]`,
  outline: `${GATE}:hover:bg-secondary ${GATE}:active:bg-secondary`,
  ghost: `${GATE}:hover:bg-secondary ${GATE}:active:bg-secondary`,
  destructive: `${GATE}:hover:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)] ${GATE}:active:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)]`,
  gradient: `${GATE}:hover:brightness-[var(--minis-button-hover-brighten,1.08)]`,
} as const

const HOVER_BRIGHTEN = `${GATE}:hover:brightness-[var(--minis-button-hover-brighten,1.08)]`
const HOVER_DARKEN = `${GATE}:hover:brightness-[var(--minis-button-hover-darken,0.92)]`
const ACTIVE_PRESSED = `${GATE}:active:brightness-pressed`
const GRADIENT_HOVER_STOPS = `${GATE}:hover:bg-[linear-gradient(var(--minis-button-gradient-hover-deg,var(--minis-button-gradient-deg,135deg)),var(--minis-button-gradient-hover-from,var(--minis-button-gradient-from,var(--minis-primary))),var(--minis-button-gradient-hover-to,var(--minis-button-gradient-to,var(--minis-accent))))]`

const VARIANTS = ['primary', 'secondary', 'outline', 'ghost', 'destructive', 'gradient'] as const

const SIZE = {
  sm: 'min-h-control-sm px-padding-control-sm gap-gap-control-sm [&_svg]:size-icon-sm text-size-subheadline-2 leading-subheadline-2',
  md: 'min-h-control-md px-padding-control-md gap-gap-control-md [&_svg]:size-icon-md text-size-subheadline-1 leading-subheadline-1',
  lg: 'min-h-control-lg px-padding-control-lg gap-gap-control-lg [&_svg]:size-icon-lg text-size-body leading-text',
} as const

const FONT = {
  sm: {
    size: 'text-size-subheadline-2',
    leading: 'leading-subheadline-2',
  },
  md: {
    size: 'text-size-subheadline-1',
    leading: 'leading-subheadline-1',
  },
  lg: {
    size: 'text-size-body',
    leading: 'leading-text',
  },
} as const

const WEIGHT = 'font-weight-2'

const HEIGHT = {
  sm: 'min-h-control-sm',
  md: 'min-h-control-md',
  lg: 'min-h-control-lg',
} as const

function cls(s: string) {
  return s.split(' ').filter(Boolean).toSorted()
}

function classesOf(className: string) {
  return className.split(' ').filter(Boolean).toSorted()
}

function expected(variant: keyof typeof VARIANT = 'primary', size: keyof typeof SIZE = 'md') {
  return [...cls(BASE), ...cls(VARIANT[variant]), ...cls(SIZE[size]), ...cls(HOVER_AUTO[variant])].toSorted()
}

describe('Button', () => {
  it('outline is transparent', () => {
    const classes = v({ variant: 'outline' })

    expect(classes).toContain('bg-transparent')
    expect(classes).not.toContain('bg-background')
  })

  it('buttonVariants returns the approved classes for every variant and size', () => {
    expect(classesOf(v())).toEqual(expected())

    for (const variant of VARIANTS) {
      for (const size of ['sm', 'md', 'lg'] as const) {
        expect(classesOf(v({ variant, size }))).toEqual(expected(variant, size))
      }
    }
  })

  it('gates every hover and active fill on the enabled state', () => {
    for (const variant of VARIANTS) {
      const classes = classesOf(v({ variant }))
      const feedback = classes.filter((c) => c.includes(':hover:') || c.includes(':active:'))
      expect(feedback.length, `variant ${variant} has no gated feedback classes`).toBeGreaterThan(0)
      for (const c of feedback) {
        expect(c.startsWith(`${GATE}:`), `ungated feedback class ${c}`).toBe(true)
      }
    }
  })

  it('enabled buttons point and disabled or aria-disabled controls show the disabled cursor', () => {
    const classes = classesOf(v())
    expect(classes).toContain('cursor-pointer')
    expect(classes).toContain('disabled:cursor-not-allowed')
    expect(classes).toContain('aria-disabled:cursor-not-allowed')

    const { container: disabledButton } = render(<Button disabled>Hi</Button>)
    expect(classesOf((disabledButton.firstElementChild as HTMLElement).className)).toContain(
      'disabled:cursor-not-allowed',
    )

    const { container: disabledAnchor } = render(
      <Button Component="a" href="#hover-cursor" disabled>
        Hi
      </Button>,
    )
    const anchor = disabledAnchor.firstElementChild as HTMLElement
    expect(anchor).toHaveAttribute('aria-disabled', 'true')
    expect(classesOf(anchor.className)).toContain('aria-disabled:cursor-not-allowed')
  })

  it('data-hover exposes the hover mode and defaults to auto', () => {
    const { container } = render(<Button>Hi</Button>)
    expect(container.firstElementChild).toHaveAttribute('data-hover', 'auto')

    const { container: brighten } = render(<Button hover="brighten">Hi</Button>)
    expect(brighten.firstElementChild).toHaveAttribute('data-hover', 'brighten')

    const { container: darken } = render(<Button hover="darken">Hi</Button>)
    expect(darken.firstElementChild).toHaveAttribute('data-hover', 'darken')

    const { container: glow } = render(<Button hover="glow">Hi</Button>)
    expect(glow.firstElementChild).toHaveAttribute('data-hover', 'glow')

    const { container: none } = render(<Button hover="none">Hi</Button>)
    expect(none.firstElementChild).toHaveAttribute('data-hover', 'none')
  })

  it('hover brighten and darken replace the semantic hover fill with a brightness filter', () => {
    for (const variant of VARIANTS) {
      const brighten = classesOf(v({ variant, hover: 'brighten' }))
      expect(brighten).toContain(HOVER_BRIGHTEN)
      expect(brighten.filter((c) => c.includes('hover:bg-'))).toEqual([])
      expect(brighten).toContain(ACTIVE_PRESSED)

      const darken = classesOf(v({ variant, hover: 'darken' }))
      expect(darken).toContain(HOVER_DARKEN)
      expect(darken.filter((c) => c.includes('hover:bg-'))).toEqual([])
      expect(darken).toContain(ACTIVE_PRESSED)
    }
  })

  it('hover none removes hover styling while keeping focus and press feedback', () => {
    for (const variant of VARIANTS) {
      const none = classesOf(v({ variant, hover: 'none' }))
      expect(none.filter((c) => c.includes(':hover:') || c.includes(':active:bg-'))).toEqual([])
      expect(none).toContain(ACTIVE_PRESSED)
      expect(none).toContain('focus-visible:ring-2')
      expect(none).toContain('focus-visible:ring-ring')
    }

    const { container } = render(
      <Button variant="primary" hover="none">
        Hi
      </Button>,
    )
    expect((container.firstElementChild as HTMLElement).className).toBe(v({ variant: 'primary', hover: 'none' }))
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
    expect(classes).toContain('px-padding-control-sm')
    expect(classes).toContain('gap-gap-control-sm')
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
    expect(classes).toContain('px-padding-control-md')
    expect(classes).toContain('gap-gap-control-md')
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
    expect(classes).toContain('px-padding-control-lg')
    expect(classes).toContain('gap-gap-control-lg')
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
    expect(classesOf(el.className)).toContain('disabled:opacity-disabled')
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
    expect(classesOf(el.className)).toContain('aria-disabled:opacity-disabled')
    fireEvent.click(el)
    expect(onClick).not.toHaveBeenCalled()
    expect(window.location.hash).not.toBe('#button')
  })

  it('disabled and loading override conflicting caller aria-disabled values and keep gating', () => {
    for (const conflict of [false, 'false'] as const) {
      for (const state of ['disabled', 'loading'] as const) {
        const onClick = vi.fn()
        const stateProps = state === 'disabled' ? { disabled: true } : { loading: true }
        const { container: anchorContainer } = render(
          <Button Component="a" href="#conflict" {...stateProps} aria-disabled={conflict} onClick={onClick}>
            Hi
          </Button>,
        )
        const anchor = anchorContainer.firstElementChild as HTMLAnchorElement
        expect(anchor, `${state} anchor ${String(conflict)}`).toHaveAttribute('aria-disabled', 'true')
        expect(anchor).not.toHaveAttribute('aria-disabled', 'false')
        const classes = classesOf(anchor.className)
        expect(classes).toContain('aria-disabled:cursor-not-allowed')
        expect(classes).toContain('aria-disabled:opacity-disabled')
        expect(classes).toContain(
          `${GATE}:hover:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)]`,
        )
        expect(classes).toContain(
          `${GATE}:active:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)]`,
        )
        fireEvent.click(anchor)
        expect(onClick).not.toHaveBeenCalled()

        const { container: buttonContainer } = render(
          <Button {...stateProps} aria-disabled={conflict} onClick={onClick}>
            Hi
          </Button>,
        )
        const button = buttonContainer.firstElementChild as HTMLButtonElement
        expect(button, `${state} button ${String(conflict)}`).toHaveAttribute('aria-disabled', 'true')
        expect(button).toBeDisabled()
      }
    }

    // Without derived disabled/loading, an explicit false still forwards.
    const { container: enabled } = render(
      <Button Component="a" href="#enabled" aria-disabled={false}>
        Hi
      </Button>,
    )
    expect(enabled.firstElementChild).toHaveAttribute('aria-disabled', 'false')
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

  it('auto keeps the approved semantic hover and active fills gated on enabled state', () => {
    for (const variant of VARIANTS) {
      expect(classesOf(v({ variant }))).toEqual(expect.arrayContaining(cls(HOVER_AUTO[variant])))
    }
    expect(classesOf(v())).toContain(ACTIVE_PRESSED)
  })

  it('gradient.hover writes only the provided hover custom properties under auto', () => {
    const { container } = render(
      <Button variant="gradient" gradient={{ from: '#2563eb', to: '#1d4ed8', hover: { to: '#60a5fa', deg: 90 } }}>
        Hi
      </Button>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el).toHaveAttribute('data-hover', 'auto')
    // The missing hover `from` stays unset: the recipe class falls back to the
    // main gradient value through the CSS var chain.
    expect(el.style.getPropertyValue('--minis-button-gradient-hover-from')).toBe('')
    expect(el.style.getPropertyValue('--minis-button-gradient-hover-to')).toBe('#60a5fa')
    expect(el.style.getPropertyValue('--minis-button-gradient-hover-deg')).toBe('90deg')

    const { container: partial } = render(
      <Button variant="gradient" gradient={{ hover: { from: '#60a5fa' } }}>
        Hi
      </Button>,
    )
    expect(
      (partial.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-gradient-hover-from'),
    ).toBe('#60a5fa')

    const { container: ignored } = render(
      <Button variant="primary" gradient={{ hover: { from: '#60a5fa' } }}>
        Hi
      </Button>,
    )
    expect(
      (ignored.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-gradient-hover-from'),
    ).toBe('')
  })

  it('gradient.hover stops replace the default gradient hover only while hover is auto', () => {
    const { container } = render(
      <Button variant="gradient" gradient={{ hover: { to: '#60a5fa' } }}>
        Hi
      </Button>,
    )
    const classes = classesOf((container.firstElementChild as HTMLElement).className)
    expect(classes).toContain(GRADIENT_HOVER_STOPS)
    expect(classes).not.toContain(HOVER_BRIGHTEN)

    // An explicit mode overrides gradient.hover: brighten ignores the stops.
    const { container: brightened } = render(
      <Button variant="gradient" hover="brighten" gradient={{ hover: { to: '#60a5fa' } }}>
        Hi
      </Button>,
    )
    const brightenedEl = brightened.firstElementChild as HTMLElement
    const brightenedClasses = classesOf(brightenedEl.className)
    expect(brightenedClasses).toContain(HOVER_BRIGHTEN)
    expect(brightenedClasses).not.toContain(GRADIENT_HOVER_STOPS)
    expect(brightenedEl.style.getPropertyValue('--minis-button-gradient-hover-to')).toBe('')

    // hover='none' disables gradient.hover as well.
    const { container: muted } = render(
      <Button variant="gradient" hover="none" gradient={{ hover: { to: '#60a5fa' } }}>
        Hi
      </Button>,
    )
    const mutedClasses = classesOf((muted.firstElementChild as HTMLElement).className)
    expect(mutedClasses).not.toContain(GRADIENT_HOVER_STOPS)
    expect(mutedClasses.filter((c) => c.includes(':hover:'))).toEqual([])
  })

  it('lets callers override colors, padding, gap, height and descendant SVG size', () => {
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
    expect(paddingClasses).not.toContain('px-padding-control-md')

    const { container: gap } = render(<Button className="gap-2">Hi</Button>)
    const gapClasses = classesOf((gap.firstElementChild as HTMLElement).className)
    expect(gapClasses).toContain('gap-2')
    expect(gapClasses).not.toContain('gap-gap-control-md')

    const { container: height } = render(<Button className="min-h-10">Hi</Button>)
    const heightClasses = classesOf((height.firstElementChild as HTMLElement).className)
    expect(heightClasses).not.toContain('min-h-control-md')
    expect(heightClasses).toContain('min-h-10')

    const { container: svg } = render(<Button className="[&_svg]:size-icon-lg">Hi</Button>)
    const svgClasses = classesOf((svg.firstElementChild as HTMLElement).className)
    expect(svgClasses).not.toContain('[&_svg]:size-icon-md')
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

  it('gradient applies the approved gradient classes', () => {
    const { container } = render(<Button variant="gradient">Hi</Button>)
    expect(classesOf((container.firstElementChild as HTMLElement).className)).toEqual(expected('gradient'))
    expect(classesOf(v({ variant: 'gradient' }))).toEqual(
      expect.arrayContaining([
        'bg-[linear-gradient(var(--minis-button-gradient-deg,135deg),var(--minis-button-gradient-from,var(--minis-primary)),var(--minis-button-gradient-to,var(--minis-accent)))]',
        'text-[color:var(--minis-button-foreground,var(--minis-primary-foreground))]',
      ]),
    )
  })

  it('gradient prop sets the custom properties and is ignored outside the gradient variant', () => {
    const { container } = render(
      <Button variant="gradient" gradient={{ from: '#facc15', to: 'var(--brand)', deg: 45 }}>
        Hi
      </Button>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el.style.getPropertyValue('--minis-button-gradient-from')).toBe('#facc15')
    expect(el.style.getPropertyValue('--minis-button-gradient-to')).toBe('var(--brand)')
    expect(el.style.getPropertyValue('--minis-button-gradient-deg')).toBe('45deg')

    const { container: partial } = render(
      <Button variant="gradient" gradient={{ deg: 90 }}>
        Hi
      </Button>,
    )
    const partialEl = partial.firstElementChild as HTMLElement
    expect(partialEl.style.getPropertyValue('--minis-button-gradient-deg')).toBe('90deg')
    expect(partialEl.style.getPropertyValue('--minis-button-gradient-from')).toBe('')

    const { container: ignored } = render(
      <Button variant="primary" gradient={{ from: '#facc15' }}>
        Hi
      </Button>,
    )
    expect((ignored.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-gradient-from')).toBe('')
  })

  it('gradient without stops keeps the token defaults from the recipe', () => {
    const { container } = render(
      <Button variant="gradient" gradient={{}}>
        Hi
      </Button>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el.style.length).toBe(0)
    expect(el.className).toContain(
      'bg-[linear-gradient(var(--minis-button-gradient-deg,135deg),var(--minis-button-gradient-from,var(--minis-primary)),var(--minis-button-gradient-to,var(--minis-accent)))]',
    )
  })

  it('autoContrast picks the dark contrast token for light stops and the light one for dark stops', () => {
    const { container: light } = render(
      <Button variant="gradient" autoContrast gradient={{ from: '#facc15', to: '#fde68a' }}>
        Hi
      </Button>,
    )
    expect((light.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe(
      'var(--minis-contrast-dark)',
    )

    const { container: dark } = render(
      <Button variant="gradient" autoContrast gradient={{ from: '#2563eb', to: '#1d4ed8' }}>
        Hi
      </Button>,
    )
    expect((dark.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe(
      'var(--minis-contrast-light)',
    )
  })

  it('autoContrast keeps the variant default foreground when no stop resolves', () => {
    const { container } = render(
      <Button variant="gradient" autoContrast>
        Hi
      </Button>,
    )
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe('')
  })

  it('autoContrast does not decide while either gradient stop is unresolved', () => {
    // The default accent stop resolves only through the browser probe; in jsdom
    // it stays unknown, so the foreground must keep the variant default instead
    // of guessing from the one parseable stop.
    const { container } = render(
      <Button variant="gradient" autoContrast gradient={{ from: '#facc15' }}>
        Hi
      </Button>,
    )
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe('')

    const { container: dark } = render(
      <Button variant="gradient" autoContrast gradient={{ from: '#000000' }}>
        Hi
      </Button>,
    )
    expect((dark.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe('')
  })

  it('autoContrast picks the higher-contrast side for mid-tone stops', () => {
    // #aaaaaa: white text is ~2.3:1 while the dark contrast token is ~8.6:1, so
    // dark must win even though a luminance threshold would call it "dark".
    const { container } = render(
      <Button variant="gradient" autoContrast gradient={{ from: '#aaaaaa', to: '#aaaaaa' }}>
        Hi
      </Button>,
    )
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe(
      'var(--minis-contrast-dark)',
    )
  })

  it('autoContrast resolves wide-gamut stops the browser computes', () => {
    const { container: light } = render(
      <Button variant="gradient" autoContrast gradient={{ from: 'oklch(0.9 0.1 90)', to: 'oklch(0.85 0.1 90)' }}>
        Hi
      </Button>,
    )
    expect((light.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe(
      'var(--minis-contrast-dark)',
    )

    const { container: dark } = render(
      <Button variant="gradient" autoContrast gradient={{ from: 'oklch(0.3 0.08 260)', to: 'oklab(0.35 0.02 -0.02)' }}>
        Hi
      </Button>,
    )
    expect((dark.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe(
      'var(--minis-contrast-light)',
    )
  })

  it('autoContrast decodes srgb-linear stops without a second gamma pass', () => {
    // Linear 0.2 is luminance 0.2: dark wins (4.7:1 vs 4.2:1). A double gamma
    // decode would darken it to ~0.033 and wrongly pick light.
    const { container } = render(
      <Button
        variant="gradient"
        autoContrast
        gradient={{ from: 'color(srgb-linear 0.2 0.2 0.2)', to: 'color(srgb-linear 0.2 0.2 0.2)' }}
      >
        Hi
      </Button>,
    )
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe(
      'var(--minis-contrast-dark)',
    )

    // color() channels are 0..1 floats, so plain srgb 1/0.65/0 stays a light
    // mid tone and dark wins, instead of collapsing toward 0 via a /255 step.
    const { container: plain } = render(
      <Button variant="gradient" autoContrast gradient={{ from: 'color(srgb 1 0.65 0)', to: 'color(srgb 1 0.65 0)' }}>
        Hi
      </Button>,
    )
    expect((plain.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe(
      'var(--minis-contrast-dark)',
    )
  })

  it('autoContrast falls back to the default foreground for translucent stops', () => {
    const cases = [
      { from: 'rgb(250 204 21 / 0.5)', to: 'rgb(250 204 21)' },
      { from: '#facc1580', to: '#facc15' },
      { from: '#facc15', to: 'oklch(0.9 0.1 90 / 0.5)' },
    ]
    for (const gradient of cases) {
      const { container } = render(
        <Button variant="gradient" autoContrast gradient={gradient}>
          Hi
        </Button>,
      )
      expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe('')
    }
  })

  it('autoContrast falls back to the default foreground when a stop cannot resolve', () => {
    // var() chains stay unresolved in jsdom (and before the browser probe
    // settles), and unknown color functions resolve in no environment, so the
    // foreground keeps the variant default instead of claiming contrast from a
    // stop it cannot see.
    const stops = [
      { from: 'var(--brand)', to: '#facc15' },
      { from: 'not-a-color(1 2 3)', to: '#facc15' },
    ]
    for (const gradient of stops) {
      const { container } = render(
        <Button variant="gradient" autoContrast gradient={gradient}>
          Hi
        </Button>,
      )
      expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe('')
    }
  })

  it('keeps content slots color-inheriting above the decorative effects', () => {
    const { container } = render(
      <Button
        variant="gradient"
        effect="sheen"
        foreground="#111827"
        before={
          <svg aria-hidden="true">
            <circle cx="8" cy="8" r="6" />
          </svg>
        }
        after={
          <svg aria-hidden="true">
            <circle cx="8" cy="8" r="6" />
          </svg>
        }
      >
        Hi
      </Button>,
    )
    const root = container.firstElementChild as HTMLElement
    // The explicit foreground lives on the root; the label and icon slots carry
    // no color of their own and inherit the root color.
    expect(root.style.getPropertyValue('--minis-button-foreground')).toBe('#111827')
    for (const slot of root.querySelectorAll(
      '[data-slot="button-before"], [data-slot="button-label"], [data-slot="button-after"]',
    )) {
      expect(slot.className).toBe('')
    }

    const { container: loading } = render(
      <Button loading effect="border">
        Hi
      </Button>,
    )
    const spinner = loading.querySelector('[data-slot="spinner"]') as HTMLElement
    // The spinner inherits currentColor as well and paints above the decoration.
    expect(spinner.className).toContain('text-current')
    expect(spinner.className).toContain('absolute')
  })

  it('preserves React 19 callback ref cleanup on rerender and unmount', () => {
    const events: string[] = []
    const nodes: (HTMLButtonElement | null)[] = []
    const first = (node: HTMLButtonElement | null) => {
      nodes.push(node)
      return () => {
        events.push('first')
      }
    }
    const second = (node: HTMLButtonElement | null) => {
      nodes.push(node)
      return () => {
        events.push('second')
      }
    }
    const { rerender, unmount } = render(<Button ref={first}>Hi</Button>)
    rerender(<Button ref={second}>Hi</Button>)
    unmount()

    expect(events).toEqual(['first', 'second'])
    expect(nodes).toHaveLength(2)
    expect(nodes.every((node) => node !== null)).toBe(true)
  })

  it('re-probes token stops on theme attribute changes and stops observing on unmount', () => {
    class StubMutationObserver {
      static instances: StubMutationObserver[] = []
      callback: MutationCallback
      targets: Node[] = []
      disconnected = false
      constructor(callback: MutationCallback) {
        this.callback = callback
        StubMutationObserver.instances.push(this)
      }
      observe(target: Node): void {
        this.targets.push(target)
      }
      disconnect(): void {
        this.disconnected = true
      }
      takeRecords(): MutationRecord[] {
        return []
      }
    }
    vi.stubGlobal('MutationObserver', StubMutationObserver)
    try {
      const { container, rerender, unmount } = render(
        <Button variant="gradient" autoContrast>
          Hi
        </Button>,
      )
      const el = container.firstElementChild as HTMLElement
      expect(StubMutationObserver.instances).toHaveLength(1)
      const observer = StubMutationObserver.instances[0]!
      expect(observer.targets.length).toBeGreaterThan(0)

      // A token mutation must re-resolve both actual stops: each stop probes a
      // baseline and a value span, so one re-probe appends four children.
      const appendChild = vi.spyOn(el, 'appendChild')
      observer.callback([], observer as unknown as MutationObserver)
      expect(appendChild.mock.calls.length).toBe(4)
      expect(el.style.getPropertyValue('--minis-button-foreground')).toBe('')

      rerender(
        <Button variant="gradient" autoContrast gradient={{ from: '#fff', to: '#eee' }}>
          Hi
        </Button>,
      )
      expect(observer.disconnected).toBe(true)
      expect(el.style.getPropertyValue('--minis-button-foreground')).toBe('var(--minis-contrast-dark)')
      rerender(
        <Button variant="gradient" autoContrast foreground="red">
          Hi
        </Button>,
      )
      expect(el.style.getPropertyValue('--minis-button-foreground')).toBe('red')
      expect(StubMutationObserver.instances).toHaveLength(1)

      rerender(
        <Button variant="gradient" autoContrast>
          Hi
        </Button>,
      )
      expect(el.style.getPropertyValue('--minis-button-foreground')).toBe('')
      expect(StubMutationObserver.instances).toHaveLength(2)
      unmount()
      expect(StubMutationObserver.instances[1]?.disconnected).toBe(true)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('autoContrast applies only to the gradient variant and foreground wins over it', () => {
    const { container: primaryOnly } = render(
      <Button autoContrast gradient={{ from: '#facc15' }}>
        Hi
      </Button>,
    )
    expect((primaryOnly.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe('')

    const { container: override } = render(
      <Button variant="gradient" autoContrast foreground="#111827" gradient={{ from: '#facc15' }}>
        Hi
      </Button>,
    )
    expect((override.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-foreground')).toBe(
      '#111827',
    )
  })

  it('effect selects the kind with the always trigger by default', () => {
    const { container } = render(<Button effect="sheen">Hi</Button>)
    const el = container.firstElementChild as HTMLElement
    expect(el).toHaveAttribute('data-effect', 'sheen')
    expect(el).toHaveAttribute('data-effect-trigger', 'always')
  })

  it('effect object configures kind, trigger, duration, and color', () => {
    const { container } = render(
      <Button effect={{ kind: 'border', trigger: 'hover', duration: 1200, color: 'rgb(0 255 0 / 0.5)' }}>Hi</Button>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el).toHaveAttribute('data-effect', 'border')
    expect(el).toHaveAttribute('data-effect-trigger', 'hover')
    expect(el.style.getPropertyValue('--minis-button-effect-duration')).toBe('1200ms')
    expect(el.style.getPropertyValue('--minis-button-effect-color')).toBe('rgb(0 255 0 / 0.5)')
  })

  it('flow requires the gradient variant', () => {
    const { container: plain } = render(<Button effect="flow">Hi</Button>)
    expect((plain.firstElementChild as HTMLElement).getAttribute('data-effect')).toBeNull()

    const { container: gradient } = render(
      <Button variant="gradient" effect="flow">
        Hi
      </Button>,
    )
    expect(gradient.firstElementChild as HTMLElement).toHaveAttribute('data-effect', 'flow')
  })

  it('caller style merges after the gradient and effect custom properties', () => {
    const { container } = render(
      <Button variant="gradient" effect="sheen" style={{ borderRadius: '2rem' }} gradient={{ from: '#facc15' }}>
        Hi
      </Button>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el.style.borderRadius).toBe('2rem')
    expect(el.style.getPropertyValue('--minis-button-gradient-from')).toBe('#facc15')
    expect(el).toHaveAttribute('data-effect', 'sheen')
  })

  it('preserves zero angles and duration and drops inactive styles on rerender', () => {
    const gradient = { deg: 0, hover: { deg: 0 } }
    const effect = { kind: 'flow', duration: 0, color: 'red' } as const
    const { getByRole, rerender } = render(
      <Button variant="gradient" gradient={gradient} effect={effect}>
        Hi
      </Button>,
    )
    const button = getByRole('button')
    expect(button.style.getPropertyValue('--minis-button-gradient-deg')).toBe('0deg')
    expect(button.style.getPropertyValue('--minis-button-gradient-hover-deg')).toBe('0deg')
    expect(button.style.getPropertyValue('--minis-button-effect-duration')).toBe('0ms')
    expect(button).toHaveAttribute('data-effect-trigger', 'always')

    rerender(
      <Button gradient={gradient} effect={effect}>
        Hi
      </Button>,
    )
    expect(button).not.toHaveAttribute('data-effect')
    expect(button).not.toHaveAttribute('data-effect-trigger')
    expect(button.style.getPropertyValue('--minis-button-gradient-deg')).toBe('')
    expect(button.style.getPropertyValue('--minis-button-gradient-hover-deg')).toBe('')
    expect(button.style.getPropertyValue('--minis-button-effect-duration')).toBe('')
    expect(button.style.getPropertyValue('--minis-button-effect-color')).toBe('')
  })

  it('flow keeps the hover mode and the gradient.hover stops reach a flowing button', () => {
    // The stops ride on the enabled-gated utility plus the flow hover rule in
    // motion.css; the mode attribute is what that rule keys on.
    const { container: stops } = render(
      <Button variant="gradient" effect="flow" gradient={{ from: '#1d4ed8', hover: { to: '#7c3aed', deg: 90 } }}>
        Hi
      </Button>,
    )
    const stopsEl = stops.firstElementChild as HTMLElement
    expect(stopsEl).toHaveAttribute('data-effect', 'flow')
    expect(stopsEl).toHaveAttribute('data-hover', 'auto')
    expect(classesOf(stopsEl.className)).toContain(GRADIENT_HOVER_STOPS)
    expect(stopsEl.style.getPropertyValue('--minis-button-gradient-hover-to')).toBe('#7c3aed')
    expect(stopsEl.style.getPropertyValue('--minis-button-gradient-hover-deg')).toBe('90deg')

    // Explicit modes override the stops: none, brighten, and glow never carry
    // the stop class, the stop variables, or any other fill than their own.
    const modes = [
      {
        hover: 'none',
        expect: (classes: string[]) => expect(classes.filter((c) => c.includes(':hover:'))).toEqual([]),
      },
      { hover: 'brighten', expect: (classes: string[]) => expect(classes).toContain(HOVER_BRIGHTEN) },
      {
        hover: 'glow',
        expect: (classes: string[]) => expect(classes.filter((c) => c.includes(':hover:'))).toEqual([]),
      },
    ] as const
    for (const mode of modes) {
      const { container } = render(
        <Button variant="gradient" effect="flow" hover={mode.hover} gradient={{ hover: { to: '#7c3aed' } }}>
          Hi
        </Button>,
      )
      const el = container.firstElementChild as HTMLElement
      expect(el).toHaveAttribute('data-effect', 'flow')
      expect(el).toHaveAttribute('data-hover', mode.hover)
      const classes = classesOf(el.className)
      expect(classes).not.toContain(GRADIENT_HOVER_STOPS)
      expect(el.style.getPropertyValue('--minis-button-gradient-hover-to')).toBe('')
      mode.expect(classes)
    }
  })

  describe('cursor glow', () => {
    // Pins the root at (100, 50) so the pointer math is readable in the tests.
    function place(el: HTMLElement) {
      return vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
        x: 100,
        y: 50,
        width: 200,
        height: 40,
        top: 50,
        right: 300,
        bottom: 90,
        left: 100,
        toJSON: () => ({}),
      } as DOMRect)
    }

    // Frames become a queue the test paints by hand. vitest's jsdom exposes a
    // real requestAnimationFrame that never fires inside a synchronous test.
    function stubFrames(firstHandle = 1) {
      const frames: FrameRequestCallback[] = []
      const cancelled: number[] = []
      let next = firstHandle
      vi.stubGlobal(
        'requestAnimationFrame',
        vi.fn((callback: FrameRequestCallback) => {
          frames.push(callback)
          return next++
        }),
      )
      vi.stubGlobal('cancelAnimationFrame', (handle: number) => {
        cancelled.push(handle)
      })
      return {
        frames,
        cancelled,
        // Runs every queued frame once, as the browser would on the next paint.
        paint: () => {
          const queued = frames.splice(0)
          for (const [index, frame] of queued.entries()) frame(index * 16)
        },
      }
    }

    function glowVars(el: HTMLElement) {
      return {
        x: el.style.getPropertyValue('--minis-button-cursor-x'),
        y: el.style.getPropertyValue('--minis-button-cursor-y'),
        opacity: el.style.getPropertyValue('--minis-button-glow-opacity'),
      }
    }

    const NO_GLOW = { x: '', y: '', opacity: '' }

    it('hover glow drops every hover utility on every variant and mirrors the mode', () => {
      for (const variant of VARIANTS) {
        const glow = classesOf(v({ variant, hover: 'glow' }))
        expect(glow.filter((c) => c.includes(':hover:') || c.includes(':active:bg-'))).toEqual([])
        expect(glow).toContain(ACTIVE_PRESSED)
        expect(glow).toContain('focus-visible:ring-2')
        expect(glow).toContain('focus-visible:ring-ring')
      }

      const { container } = render(<Button hover="glow">Hi</Button>)
      const el = container.firstElementChild as HTMLElement
      expect(el).toHaveAttribute('data-hover', 'glow')
      expect(el.className).toBe(v({ variant: 'primary', hover: 'glow' }))

      // @ts-expect-error invalid hover mode
      v({ hover: 'pulse' })
    })

    it('hover glow overrides gradient.hover stops', () => {
      const { container } = render(
        <Button variant="gradient" hover="glow" gradient={{ hover: { to: '#60a5fa', deg: 45 } }}>
          Hi
        </Button>,
      )
      const el = container.firstElementChild as HTMLElement
      const classes = classesOf(el.className)
      expect(el).toHaveAttribute('data-hover', 'glow')
      expect(classes).not.toContain(GRADIENT_HOVER_STOPS)
      expect(classes).not.toContain(HOVER_BRIGHTEN)
      expect(el.style.getPropertyValue('--minis-button-gradient-hover-to')).toBe('')
      expect(el.style.getPropertyValue('--minis-button-gradient-hover-deg')).toBe('')
    })

    it('gradient.glow colors the glow on every variant and only while the mode is glow', () => {
      const colorOf = (container: HTMLElement) =>
        (container.firstElementChild as HTMLElement).style.getPropertyValue('--minis-button-glow-color')

      // Unlike the stop fields, the glow color is not gradient-specific.
      const { container: primary } = render(
        <Button hover="glow" gradient={{ glow: '#facc15' }}>
          Hi
        </Button>,
      )
      expect(colorOf(primary)).toBe('#facc15')

      const { container: gradient } = render(
        <Button variant="gradient" hover="glow" gradient={{ glow: 'var(--brand)' }}>
          Hi
        </Button>,
      )
      expect(colorOf(gradient)).toBe('var(--brand)')

      // A disabled glow button keeps its color; motion.css keeps the layer off.
      const { container: disabled } = render(
        <Button hover="glow" disabled gradient={{ glow: '#facc15' }}>
          Hi
        </Button>,
      )
      expect(colorOf(disabled)).toBe('#facc15')

      for (const mode of ['auto', 'brighten', 'none'] as const) {
        const { container } = render(
          <Button variant="gradient" hover={mode} gradient={{ glow: '#facc15' }}>
            Hi
          </Button>,
        )
        expect(colorOf(container), mode).toBe('')
      }
    })

    it('sets independent glow delays and removes stale settings on rerender', () => {
      const glow = { color: '#fde68a', delay: { enter: 120, exit: 240 }, duration: 450 }
      const { getByRole, rerender } = render(
        <Button hover="glow" gradient={{ glow }} effect={{ kind: 'sheen', duration: 900 }}>
          Hi
        </Button>,
      )
      const button = getByRole('button')
      const settings = () =>
        ['color', 'enter-delay', 'exit-delay', 'duration'].map((name) =>
          button.style.getPropertyValue(`--minis-button-glow-${name}`),
        )
      expect(settings()).toEqual(['#fde68a', '120ms', '240ms', '450ms'])
      expect(button.style.getPropertyValue('--minis-button-effect-duration')).toBe('900ms')

      rerender(
        <Button variant="gradient" hover="glow" gradient={{ glow: { delay: { exit: 0 }, duration: 0 } }}>
          Hi
        </Button>,
      )
      expect(settings()).toEqual(['', '', '0ms', '0ms'])
      rerender(
        <Button hover="glow" gradient={{ glow: { delay: { enter: 0 } } }}>
          Hi
        </Button>,
      )
      expect(settings()).toEqual(['', '0ms', '', ''])
      rerender(
        <Button hover="glow" gradient={{ glow: 'red' }}>
          Hi
        </Button>,
      )
      expect(settings()).toEqual(['red', '', '', ''])
      rerender(
        <Button hover="glow" gradient={{ glow: {} }}>
          Hi
        </Button>,
      )
      expect(settings()).toEqual(['', '', '', ''])
      rerender(
        <Button hover="none" gradient={{ glow }}>
          Hi
        </Button>,
      )
      expect(settings()).toEqual(['', '', '', ''])
    })

    it('falls back to CSS defaults for invalid glow timings', () => {
      const glow = { delay: { enter: -1, exit: Infinity }, duration: NaN }
      const { getByRole } = render(
        <Button hover="glow" gradient={{ glow }}>
          Hi
        </Button>,
      )
      const button = getByRole('button')
      expect(button.style.getPropertyValue('--minis-button-glow-enter-delay')).toBe('')
      expect(button.style.getPropertyValue('--minis-button-glow-exit-delay')).toBe('')
      expect(button.style.getPropertyValue('--minis-button-glow-duration')).toBe('')
    })

    it('writes the mouse and pen position relative to the root and reveals the layer', () => {
      const { frames, paint } = stubFrames()
      try {
        const { container } = render(<Button hover="glow">Hi</Button>)
        const el = container.firstElementChild as HTMLElement
        place(el)

        fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
        paint()
        expect(glowVars(el)).toEqual({ x: '30px', y: '10px', opacity: '1' })

        fireEvent.pointerMove(el, { pointerType: 'pen', clientX: 100, clientY: 90 })
        expect(frames).toHaveLength(1)
        paint()
        expect(glowVars(el)).toEqual({ x: '0px', y: '40px', opacity: '1' })
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('writes on the event itself when the view has no animation frame budget', () => {
      vi.stubGlobal('requestAnimationFrame', undefined)
      vi.stubGlobal('cancelAnimationFrame', undefined)
      try {
        const { container } = render(<Button hover="glow">Hi</Button>)
        const el = container.firstElementChild as HTMLElement
        place(el)

        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
        expect(glowVars(el)).toEqual({ x: '30px', y: '10px', opacity: '1' })

        // A second move is not held back by a frame that will never come.
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 60 })
        expect(glowVars(el)).toEqual({ x: '50px', y: '10px', opacity: '1' })
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('tracks moves that bubble from the label and icon slots', () => {
      const { paint } = stubFrames()
      try {
        const { container } = render(
          <Button hover="glow" before="icon">
            Hi
          </Button>,
        )
        const el = container.firstElementChild as HTMLElement
        place(el)
        const label = el.querySelector('[data-slot="button-label"]') as HTMLElement
        fireEvent.pointerMove(label, { pointerType: 'mouse', clientX: 160, clientY: 70 })
        paint()
        expect(glowVars(el)).toEqual({ x: '60px', y: '20px', opacity: '1' })
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('ignores touch and unknown pointer types without reading layout', () => {
      const { frames, paint } = stubFrames()
      try {
        const { container } = render(<Button hover="glow">Hi</Button>)
        const el = container.firstElementChild as HTMLElement
        const rect = place(el)

        fireEvent.pointerEnter(el, { pointerType: 'touch', clientX: 130, clientY: 60 })
        fireEvent.pointerMove(el, { pointerType: 'touch', clientX: 140, clientY: 60 })
        fireEvent.pointerMove(el, { clientX: 150, clientY: 60 })
        paint()
        expect(frames).toHaveLength(0)
        expect(glowVars(el)).toEqual(NO_GLOW)
        expect(rect).not.toHaveBeenCalled()

        // A later mouse move is tracked, so an emulated touch hover leaves
        // nothing behind.
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 60 })
        paint()
        expect(glowVars(el)).toEqual({ x: '50px', y: '10px', opacity: '1' })
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('coalesces moves into one animation frame that writes the latest position', () => {
      const { frames, paint } = stubFrames()
      try {
        const { container } = render(<Button hover="glow">Hi</Button>)
        const el = container.firstElementChild as HTMLElement
        const rect = place(el)

        fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 110, clientY: 60 })
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 120, clientY: 60 })
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 70 })
        // Nothing is revealed before the frame, so the glow never flashes at
        // the fallback center before it reaches the pointer.
        expect(requestAnimationFrame).toHaveBeenCalledTimes(1)
        expect(rect).not.toHaveBeenCalled()
        expect(glowVars(el)).toEqual(NO_GLOW)

        paint()
        expect(rect).toHaveBeenCalledTimes(1)
        expect(glowVars(el)).toEqual({ x: '30px', y: '20px', opacity: '1' })

        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 70 })
        expect(requestAnimationFrame).toHaveBeenCalledTimes(2)
        expect(frames).toHaveLength(1)
        paint()
        expect(rect).toHaveBeenCalledTimes(2)
        expect(glowVars(el)).toEqual({ x: '50px', y: '20px', opacity: '1' })
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('fades the glow at the last position on pointerleave, pointercancel, and blur, then tracks again', () => {
      const { paint } = stubFrames()
      try {
        const fades = [
          { name: 'pointerleave', fire: (el: HTMLElement) => fireEvent.pointerLeave(el) },
          { name: 'pointercancel', fire: (el: HTMLElement) => fireEvent.pointerCancel(el) },
          { name: 'blur', fire: (el: HTMLElement) => fireEvent.blur(el) },
        ]
        for (const { name, fire } of fades) {
          const { container } = render(<Button hover="glow">Hi</Button>)
          const el = container.firstElementChild as HTMLElement
          place(el)
          fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
          paint()
          expect(glowVars(el).opacity, name).toBe('1')

          // Only opacity clears so the CSS fade runs at the last position; the
          // position vars stay off-center instead of snapping to 50% 50%.
          fire(el)
          expect(glowVars(el), name).toEqual({ x: '30px', y: '10px', opacity: '' })

          // Re-entering keeps the old position hidden until the new frame
          // writes both the updated position and opacity together.
          fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 60 })
          expect(glowVars(el), `${name} pre-frame`).toEqual({ x: '30px', y: '10px', opacity: '' })
          paint()
          expect(glowVars(el), `${name} re-entry`).toEqual({ x: '50px', y: '10px', opacity: '1' })
        }
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('cancels a pending frame on leave so a stale position never appears', () => {
      const { frames, cancelled } = stubFrames()
      try {
        const { container } = render(<Button hover="glow">Hi</Button>)
        const el = container.firstElementChild as HTMLElement
        place(el)
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
        expect(frames).toHaveLength(1)

        fireEvent.pointerLeave(el)
        expect(cancelled).toEqual([1])
        expect(glowVars(el)).toEqual(NO_GLOW)
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('coalesces and cancels a pending frame with handle zero when loading starts', () => {
      const { frames, cancelled } = stubFrames(0)
      try {
        const { getByRole, rerender } = render(<Button hover="glow">Hi</Button>)
        const button = getByRole('button')
        fireEvent.pointerMove(button, { pointerType: 'mouse', clientX: 10 })
        fireEvent.pointerMove(button, { pointerType: 'mouse', clientX: 20 })
        expect(frames).toHaveLength(1)

        rerender(
          <Button hover="glow" loading>
            Hi
          </Button>,
        )
        expect(cancelled).toEqual([0])
        expect(glowVars(button)).toEqual(NO_GLOW)
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('keeps position vars through a fade and clears them on full reset paths', () => {
      const { paint } = stubFrames()
      try {
        // Tracking turning off clears the retained fade position and does not
        // restore it when re-enabled without a new pointer move.
        const resets = [
          { name: 'disabled', props: { disabled: true } },
          { name: 'loading', props: { loading: true } },
          { name: 'aria-disabled', props: { 'aria-disabled': true } },
        ] as const
        for (const { name, props } of resets) {
          const { container, rerender } = render(
            <Button Component="a" href="#glow" hover="glow">
              Hi
            </Button>,
          )
          const el = container.firstElementChild as HTMLElement
          place(el)
          fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
          paint()
          expect(glowVars(el), name).toEqual({ x: '30px', y: '10px', opacity: '1' })
          fireEvent.pointerLeave(el)
          expect(glowVars(el), `${name} fade`).toEqual({ x: '30px', y: '10px', opacity: '' })

          rerender(
            <Button Component="a" href="#glow" hover="glow" {...props}>
              Hi
            </Button>,
          )
          expect(glowVars(el), name).toEqual(NO_GLOW)
          rerender(
            <Button Component="a" href="#glow" hover="glow">
              Hi
            </Button>,
          )
          expect(glowVars(el), `${name} re-enable`).toEqual(NO_GLOW)
        }

        // Leaving glow mode also performs the full reset.
        const { container: mode, rerender: rerenderMode } = render(<Button hover="glow">Hi</Button>)
        const modeEl = mode.firstElementChild as HTMLElement
        place(modeEl)
        fireEvent.pointerMove(modeEl, { pointerType: 'mouse', clientX: 140, clientY: 70 })
        paint()
        fireEvent.pointerLeave(modeEl)
        expect(glowVars(modeEl)).toEqual({ x: '40px', y: '20px', opacity: '' })
        rerenderMode(<Button hover="auto">Hi</Button>)
        expect(glowVars(modeEl)).toEqual(NO_GLOW)
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('clears retained fade position on unmount', () => {
      const { paint } = stubFrames()
      try {
        const { container, unmount } = render(<Button hover="glow">Hi</Button>)
        const el = container.firstElementChild as HTMLElement
        place(el)
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 140, clientY: 70 })
        paint()
        fireEvent.pointerLeave(el)
        expect(glowVars(el)).toEqual({ x: '40px', y: '20px', opacity: '' })
        unmount()
        expect(glowVars(el)).toEqual(NO_GLOW)
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('cancels a pending frame on unmount', () => {
      const { frames, cancelled } = stubFrames()
      try {
        const { container, unmount } = render(<Button hover="glow">Hi</Button>)
        const el = container.firstElementChild as HTMLElement
        place(el)
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
        expect(frames).toHaveLength(1)

        unmount()
        expect(cancelled).toEqual([1])
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('never tracks disabled, loading, or aria-disabled controls', () => {
      const { frames, paint } = stubFrames()
      try {
        const { container: disabled } = render(
          <Button hover="glow" disabled>
            Hi
          </Button>,
        )
        const { container: loading } = render(
          <Button hover="glow" loading>
            Hi
          </Button>,
        )
        const { container: anchor } = render(
          <Button Component="a" href="#glow" hover="glow" disabled>
            Hi
          </Button>,
        )
        expect(anchor.firstElementChild).toHaveAttribute('aria-disabled', 'true')

        for (const root of [disabled, loading, anchor]) {
          const el = root.firstElementChild as HTMLElement
          const rect = place(el)
          fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
          fireEvent.pointerMove(el, { pointerType: 'pen', clientX: 140, clientY: 60 })
          paint()
          expect(glowVars(el)).toEqual(NO_GLOW)
          expect(rect).not.toHaveBeenCalled()
        }
        expect(frames).toHaveLength(0)
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('respects a caller-supplied aria-disabled prop and clears tracked state when it flips', () => {
      const { frames, paint } = stubFrames()
      try {
        for (const value of [true, 'true'] as const) {
          const { container, rerender, unmount } = render(
            <Button Component="a" href="#glow" hover="glow" aria-disabled={value}>
              Hi
            </Button>,
          )
          const el = container.firstElementChild as HTMLElement
          expect(el).toHaveAttribute('aria-disabled', 'true')
          const rect = place(el)

          // An explicitly aria-disabled anchor never tracks the pointer.
          fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
          fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 140, clientY: 60 })
          paint()
          expect(glowVars(el)).toEqual(NO_GLOW)
          expect(rect).not.toHaveBeenCalled()
          expect(frames).toHaveLength(0)

          // Removing aria-disabled must not reveal a stale highlight before a move.
          rerender(
            <Button Component="a" href="#glow" hover="glow" aria-disabled={false}>
              Hi
            </Button>,
          )
          expect(glowVars(el)).toEqual(NO_GLOW)
          expect(frames).toHaveLength(0)

          // The now-enabled anchor tracks normally on the next pointer move.
          fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
          paint()
          expect(glowVars(el)).toEqual({ x: '30px', y: '10px', opacity: '1' })

          // Adding aria-disabled back clears the tracked properties immediately.
          rerender(
            <Button Component="a" href="#glow" hover="glow" aria-disabled={true}>
              Hi
            </Button>,
          )
          expect(glowVars(el)).toEqual(NO_GLOW)
          unmount()
        }
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('clears an active glow when tracking is disabled and does not restore it when re-enabled', () => {
      const { paint } = stubFrames()
      try {
        const { container, rerender } = render(<Button hover="glow">Hi</Button>)
        const el = container.firstElementChild as HTMLElement
        place(el)
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
        paint()
        expect(glowVars(el)).toEqual({ x: '30px', y: '10px', opacity: '1' })

        rerender(
          <Button hover="glow" disabled>
            Hi
          </Button>,
        )
        expect(glowVars(el)).toEqual(NO_GLOW)

        rerender(<Button hover="glow">Hi</Button>)
        expect(glowVars(el)).toEqual(NO_GLOW)
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('treats an explicit aria-disabled prop like a disabled control for glow tracking', () => {
      const { paint } = stubFrames()
      try {
        const anchor = (ariaDisabled: boolean | 'true' | 'false' | undefined) => (
          <Button Component="a" href="#aria-glow" hover="glow" aria-disabled={ariaDisabled}>
            Hi
          </Button>
        )
        const { container, rerender } = render(anchor(undefined))
        const el = container.firstElementChild as HTMLElement
        place(el)

        // A live shown glow is cleared the moment the prop flips true.
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
        paint()
        expect(glowVars(el)).toEqual({ x: '30px', y: '10px', opacity: '1' })
        rerender(anchor(true))
        expect(el).toHaveAttribute('aria-disabled', 'true')
        expect(glowVars(el)).toEqual(NO_GLOW)

        // Flipping back must not reveal the stale highlight, and moves are not
        // tracked while aria-disabled stands.
        rerender(anchor(false))
        expect(glowVars(el)).toEqual(NO_GLOW)
        paint()
        expect(glowVars(el)).toEqual(NO_GLOW)

        rerender(anchor(true))
        const rect = place(el)
        rect.mockClear()
        fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 150, clientY: 60 })
        fireEvent.pointerMove(el, { pointerType: 'pen', clientX: 160, clientY: 60 })
        paint()
        expect(glowVars(el)).toEqual(NO_GLOW)
        expect(rect).not.toHaveBeenCalled()

        // Booleanish string forms behave like their boolean values.
        rerender(anchor('false'))
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 60 })
        paint()
        expect(glowVars(el)).toEqual({ x: '50px', y: '10px', opacity: '1' })

        rerender(anchor('true'))
        expect(glowVars(el)).toEqual(NO_GLOW)
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('does not re-render while tracking', () => {
      const { paint } = stubFrames()
      try {
        let commits = 0
        const { container } = render(
          <Profiler
            id="glow"
            onRender={() => {
              commits += 1
            }}
          >
            <Button hover="glow">Hi</Button>
          </Profiler>,
        )
        const el = container.firstElementChild as HTMLElement
        place(el)
        const mounted = commits

        fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 140, clientY: 60 })
        paint()
        expect(glowVars(el).opacity).toBe('1')
        fireEvent.pointerLeave(el)
        expect(glowVars(el)).toEqual({ x: '40px', y: '10px', opacity: '' })
        expect(commits).toBe(mounted)
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('runs the caller handlers first and keeps them when tracking is skipped', () => {
      const { paint } = stubFrames()
      try {
        const calls: string[] = []
        let el!: HTMLElement
        // Each caller handler reports the glow state it sees at call time.
        const reads = (name: string) => () => {
          calls.push(`${name}:${el.style.getPropertyValue('--minis-button-glow-opacity') || '-'}`)
        }
        const onPointerDown = vi.fn()
        const { container } = render(
          <Button
            hover="glow"
            onPointerEnter={reads('enter')}
            onPointerMove={reads('move')}
            onPointerDown={onPointerDown}
            onPointerLeave={reads('leave')}
            onPointerCancel={reads('cancel')}
            onBlur={reads('blur')}
          >
            Hi
          </Button>,
        )
        el = container.firstElementChild as HTMLElement
        place(el)

        // The caller sees no glow yet on enter; tracking writes right after it.
        fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
        expect(calls).toEqual(['enter:-'])
        paint()
        calls.length = 0

        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 140, clientY: 60 })
        fireEvent.pointerDown(el, { pointerType: 'mouse' })
        expect(calls).toEqual(['move:1'])
        expect(onPointerDown).toHaveBeenCalledTimes(1)
        calls.length = 0

        // Leave runs before the fade, so the caller still sees the glow; the
        // fade clears opacity but keeps the last tracked position.
        fireEvent.pointerLeave(el)
        expect(calls).toEqual(['leave:1'])
        expect(glowVars(el)).toEqual({ x: '30px', y: '10px', opacity: '' })
        calls.length = 0
        fireEvent.pointerCancel(el)
        expect(calls).toEqual(['cancel:-'])
        calls.length = 0
        fireEvent.blur(el)
        expect(calls).toEqual(['blur:-'])

        // Skipped tracking still forwards every handler exactly once.
        const forwarded = {
          onPointerEnter: vi.fn(),
          onPointerMove: vi.fn(),
          onPointerDown: vi.fn(),
          onPointerLeave: vi.fn(),
          onPointerCancel: vi.fn(),
          onBlur: vi.fn(),
        }
        const { container: blocked } = render(
          <Button hover="glow" disabled {...forwarded}>
            Hi
          </Button>,
        )
        const blockedEl = blocked.firstElementChild as HTMLElement
        fireEvent.pointerEnter(blockedEl, { pointerType: 'mouse' })
        fireEvent.pointerMove(blockedEl, { pointerType: 'touch' })
        fireEvent.pointerDown(blockedEl)
        fireEvent.pointerLeave(blockedEl)
        fireEvent.pointerCancel(blockedEl)
        fireEvent.blur(blockedEl)
        paint()
        for (const handler of Object.values(forwarded)) {
          expect(handler).toHaveBeenCalledTimes(1)
        }
        expect(glowVars(blockedEl)).toEqual(NO_GLOW)
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('keeps the highlight static under prefers-reduced-motion and resumes tracking when it clears', () => {
      const listeners: (() => void)[] = []
      const query = {
        matches: true,
        addEventListener: vi.fn((_type: string, listener: () => void) => {
          listeners.push(listener)
        }),
        removeEventListener: vi.fn(),
      }
      const matchMedia = vi.fn(() => query)
      vi.stubGlobal('matchMedia', matchMedia)
      const { frames, paint } = stubFrames()
      try {
        const { container, unmount } = render(<Button hover="glow">Hi</Button>)
        const el = container.firstElementChild as HTMLElement
        const rect = place(el)
        expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')

        // Revealed on the next frame like the moving glow, but with no position.
        fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
        expect(glowVars(el)).toEqual(NO_GLOW)
        paint()
        expect(glowVars(el)).toEqual({ x: '', y: '', opacity: '1' })

        // Leaving clears only opacity, and re-entering reveals the static center again.
        fireEvent.pointerLeave(el)
        expect(glowVars(el), 'reduced leave').toEqual(NO_GLOW)
        fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 140, clientY: 60 })
        expect(glowVars(el), 'reduced re-enter pre-frame').toEqual(NO_GLOW)
        paint()
        expect(glowVars(el), 'reduced re-enter').toEqual({ x: '', y: '', opacity: '1' })

        // Further moves schedule nothing and read no layout.
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 70 })
        expect(frames).toHaveLength(0)
        expect(rect).not.toHaveBeenCalled()

        // The preference can clear while the page is open: tracking resumes.
        query.matches = false
        for (const listener of listeners) listener()
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 160, clientY: 70 })
        expect(frames).toHaveLength(1)
        paint()
        expect(glowVars(el)).toEqual({ x: '60px', y: '20px', opacity: '1' })

        unmount()
        expect(query.removeEventListener).toHaveBeenCalledWith('change', listeners[0])
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('keeps content slots color-inheriting above the glow layer', () => {
      const { container } = render(
        <Button hover="glow" variant="gradient" effect="sheen" before="icon" after="icon">
          Hi
        </Button>,
      )
      const root = container.firstElementChild as HTMLElement
      expect(root).toHaveAttribute('data-effect', 'sheen')
      for (const slot of root.querySelectorAll(
        '[data-slot="button-before"], [data-slot="button-label"], [data-slot="button-after"]',
      )) {
        expect(slot.className).toBe('')
      }

      const { container: loading } = render(
        <Button hover="glow" loading>
          Hi
        </Button>,
      )
      const spinner = loading.querySelector('[data-slot="spinner"]') as HTMLElement
      expect(spinner.className).toContain('text-current')
      expect(spinner.className).toContain('absolute')
    })
  })
})
