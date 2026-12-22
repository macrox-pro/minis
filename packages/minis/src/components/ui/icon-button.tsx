import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const iconButtonVariants = tv({
  base: 'inline-flex items-center justify-center rounded-control bg-secondary text-(length:--minis-font-size-text) leading-(--minis-line-height-text) font-(weight:--minis-font-weight-3) text-foreground hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] focus-visible:ring-2 focus-visible:ring-ring active:brightness-(--minis-pressed-brightness) disabled:opacity-(--minis-opacity-disabled)',
  variants: {
    size: {
      sm: 'size-control-sm [&_svg]:size-icon-sm',
      md: 'size-control-md [&_svg]:size-icon-md',
      lg: 'size-control-lg [&_svg]:size-icon-lg',
    },
  },
  defaultVariants: { size: 'md' },
})

/**
 * A square icon-only button with the secondary fill and control sizing.
 */
type IconButtonProps = ComponentProps<'button'> & VariantProps<typeof iconButtonVariants>

function IconButton({ size, className, ...props }: IconButtonProps) {
  return <button type="button" data-slot="icon-button" className={iconButtonVariants({ size, className })} {...props} />
}

export { IconButton, iconButtonVariants }
export type { IconButtonProps }
