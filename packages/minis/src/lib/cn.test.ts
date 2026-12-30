import { describe, expect, it } from 'vitest'

import { cn, defineVariants, tv } from './cn'

describe('cn and tv (cn + tailwind-variants/lite)', () => {
  it('resolves variants, slots, and call-site className conflicts via tv', () => {
    const recipe = defineVariants({
      slots: { base: 'rounded-lg bg-surface px-3 py-2 text-foreground', label: 'text-sm font-medium' },
      variants: {
        tone: { destructive: { base: 'bg-destructive text-destructive-foreground' } },
        size: { sm: { base: 'px-2 py-1', label: 'text-xs' } },
      },
    })
    const slots = tv(recipe)({ tone: 'destructive', size: 'sm' })
    const base = slots.base({ className: 'px-6' })
    expect(base).toContain('px-6')
    expect(base).not.toContain('px-2')
    expect(base).toContain('bg-destructive')
    expect(base).not.toContain('bg-surface')
    expect(slots.label()).toContain('text-xs')
  })

  it('keeps typography token classes next to a caller color and replaces them with a caller size or weight', () => {
    const type = 'text-size-body leading-text font-weight-3'
    expect(cn(type, 'text-muted-foreground')).toBe(`${type} text-muted-foreground`)
    expect(cn(type, 'text-sm')).toBe('font-weight-3 text-sm')
    expect(cn(type, 'leading-none')).toBe('text-size-body font-weight-3 leading-none')
    expect(cn(type, 'font-bold')).toBe('text-size-body leading-text font-bold')
  })

  it('resolves named kit tokens against standard utilities in either order', () => {
    const cases: Array<[string, string]> = [
      ['h-control-md', 'h-12'],
      ['min-h-control-lg', 'min-h-0'],
      ['size-avatar-lg', 'size-10'],
      ['size-icon-md', 'size-6'],
      ['mb-safe-bottom', 'mb-0'],
      ['pt-safe-top', 'pt-space-4'],
      ['py-space-4', 'py-4'],
      ['px-padding-control-md', 'px-space-4'],
      ['gap-gap-control-md', 'gap-space-2'],
      ['rounded-control', 'rounded-full'],
      ['rounded-t-surface', 'rounded-t-none'],
      ['shadow-overlay', 'shadow-none'],
      ['opacity-disabled', 'opacity-100'],
      ['brightness-pressed', 'brightness-100'],
    ]
    for (const [token, override] of cases) {
      expect(cn(token, override)).toBe(override)
      expect(cn(override, token)).toBe(token)
    }
  })

  it('keeps independent axes and responsive sizes when overriding a control', () => {
    const button = tv({ base: 'h-control-sm rounded-control px-padding-control-sm sm:h-control-md' })
    expect(new Set(button({ className: 'h-12' }).split(' '))).toEqual(
      new Set(['px-padding-control-sm', 'sm:h-control-md', 'rounded-control', 'h-12']),
    )
  })
})
