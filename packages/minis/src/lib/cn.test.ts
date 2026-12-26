import { describe, expect, it } from 'vitest'

import { cn, defineVariants, tv } from './cn'

describe('cn and tv (cn + tailwind-variants/lite)', () => {
  it('merges conflicting Tailwind utility classes via cn', () => {
    const isHidden = Math.random() < 0
    expect(cn('px-2 py-1 text-sm', 'px-4', isHidden && 'hidden', { 'font-medium': true })).toBe(
      'py-1 text-sm px-4 font-medium',
    )
  })

  it('resolves variants, slots, and call-site className conflicts via tv', () => {
    const recipe = defineVariants({
      slots: {
        base: 'rounded-lg bg-surface px-3 py-2 text-foreground',
        label: 'text-sm font-medium',
      },
      variants: {
        tone: {
          primary: {
            base: 'bg-primary text-primary-foreground',
          },
          destructive: {
            base: 'bg-destructive text-destructive-foreground',
          },
        },
        size: {
          sm: { base: 'px-2 py-1', label: 'text-xs' },
          md: { base: 'px-4 py-2', label: 'text-sm' },
        },
      },
      defaultVariants: {
        tone: 'primary',
        size: 'md',
      },
    })

    const styled = tv(recipe)
    const slots = styled({ tone: 'destructive', size: 'sm' })

    expect(slots.base({ className: 'px-6' })).toContain('px-6')
    expect(slots.base({ className: 'px-6' })).not.toContain('px-2')
    expect(slots.base()).toContain('bg-destructive')
    expect(slots.base()).not.toContain('bg-surface')
    expect(slots.label()).toContain('text-xs')
  })

  it('keeps typography token classes next to a caller color and replaces them with a caller size or weight', () => {
    const type = 'text-size-body leading-text font-weight-3'
    expect(cn(type, 'text-muted-foreground')).toBe(`${type} text-muted-foreground`)
    expect(cn(type, 'text-sm')).toBe('font-weight-3 text-sm')
    expect(cn(type, 'leading-none')).toBe('text-size-body font-weight-3 leading-none')
    expect(cn(type, 'font-bold')).toBe('text-size-body leading-text font-bold')
  })

  it.each([
    ['h-control-md', 'h-12'],
    ['min-h-control-lg', 'min-h-0'],
    ['size-avatar-lg', 'size-10'],
    ['size-icon-md', 'size-6'],
    ['mb-safe-bottom', 'mb-0'],
    ['pt-safe-top', 'pt-space-4'],
    ['rounded-control', 'rounded-full'],
    ['rounded-t-surface', 'rounded-t-none'],
  ])('resolves %s and %s in either order', (token, override) => {
    expect(cn(token, override)).toBe(override)
    expect(cn(override, token)).toBe(token)
  })

  it('keeps independent axes and responsive sizes when overriding a control', () => {
    const button = tv({ base: 'h-control-sm rounded-control px-padding-control-sm sm:h-control-md' })
    expect(new Set(button({ className: 'h-12' }).split(' '))).toEqual(
      new Set(['px-padding-control-sm', 'sm:h-control-md', 'rounded-control', 'h-12']),
    )
  })

  it('lets a caller class replace the other named kit token utilities', () => {
    expect(cn('py-space-4', 'py-4')).toBe('py-4')
    expect(cn('px-padding-control-md', 'px-space-4')).toBe('px-space-4')
    expect(cn('gap-gap-control-md', 'gap-space-2')).toBe('gap-space-2')
    expect(cn('shadow-overlay', 'shadow-none')).toBe('shadow-none')
    expect(cn('opacity-disabled', 'opacity-100')).toBe('opacity-100')
    expect(cn('brightness-pressed', 'brightness-100')).toBe('brightness-100')
  })
})
