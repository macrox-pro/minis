import { createCn, createTwMerge } from 'cn/config'
import { createTV, defineVariants } from 'tailwind-variants/lite'
import type { ClassValue, VariantProps } from 'tailwind-variants/lite'

/**
 * Named kit utilities are unknown to the default `cn` tables. Without these
 * groups, `cn` treats `text-size-*` as a color and drops it next to a color
 * class, and caller overrides do not replace the other named kit classes.
 */
const kitClassMerge = {
  extend: {
    theme: {
      spacing: [
        'safe-top',
        'safe-right',
        'safe-bottom',
        'safe-left',
        'control-sm',
        'control-md',
        'control-lg',
        'avatar-sm',
        'avatar-md',
        'avatar-lg',
        'icon-sm',
        'icon-md',
        'icon-lg',
        'space-1',
        'space-2',
        'space-3',
        'space-4',
        'space-5',
        'space-6',
        'padding-control-sm',
        'padding-control-md',
        'padding-control-lg',
        'gap-control-sm',
        'gap-control-md',
        'gap-control-lg',
      ],
      radius: ['control', 'surface'],
      text: [
        'size-large-title',
        'size-title-1',
        'size-title-2',
        'size-title-3',
        'size-headline',
        'size-body',
        'size-subheadline-1',
        'size-subheadline-2',
        'size-caption-1',
        'size-caption-2',
      ],
      leading: [
        'large-title',
        'title-1',
        'title-2',
        'title-3',
        'headline',
        'text',
        'subheadline-1',
        'subheadline-2',
        'caption-1',
        'caption-2',
      ],
      'font-weight': ['weight-1', 'weight-2', 'weight-3'],
      shadow: ['elevated', 'overlay', 'bar'],
    },
    classGroups: {
      opacity: [{ opacity: ['disabled'] }],
      brightness: [{ brightness: ['pressed'] }],
    },
  },
}

/**
 * Shared Tailwind Variants factory bound to `cn`'s compiled Tailwind v4 merge engine.
 * Using `tailwind-variants/lite` avoids shipping a duplicate merge table alongside `cn`.
 */
export const cn = createCn(kitClassMerge)
export const twMerge = createTwMerge(kitClassMerge)
export const tv = createTV({ twMerge })

export { defineVariants }
export type { ClassValue, VariantProps }
