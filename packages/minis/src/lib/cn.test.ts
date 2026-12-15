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
        base: 'rounded-lg px-3 py-2 bg-surface text-foreground',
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
})
