import { cn, twMerge } from 'cn'
import { createTV, defineVariants } from 'tailwind-variants/lite'
import type { ClassValue, VariantProps } from 'tailwind-variants/lite'

/**
 * Shared Tailwind Variants factory bound to `cn`'s compiled Tailwind v4 merge engine.
 * Using `tailwind-variants/lite` avoids shipping a duplicate merge table alongside `cn`.
 */
export const tv = createTV({ twMerge })

export { cn, defineVariants }
export type { ClassValue, VariantProps }
