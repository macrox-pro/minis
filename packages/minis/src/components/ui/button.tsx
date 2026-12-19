import type { ComponentProps, ElementType, MouseEvent, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const buttonVariants = tv({
  base: 'inline-flex items-center justify-center rounded-control font-(weight:--minis-font-weight-2) focus-visible:ring-2 focus-visible:ring-ring active:brightness-(--minis-pressed-brightness) disabled:opacity-(--minis-opacity-disabled) aria-disabled:opacity-(--minis-opacity-disabled)',
  variants: {
    variant: {
      primary:
        'bg-primary text-primary-foreground hover:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)] active:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)]',
      secondary:
        'bg-secondary text-foreground hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] active:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]',
      outline: 'border border-border bg-background text-foreground hover:bg-secondary active:bg-secondary',
      ghost: 'bg-transparent text-foreground hover:bg-secondary active:bg-secondary',
      destructive:
        'bg-destructive text-destructive-foreground hover:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)] active:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)]',
    },
    size: {
      sm: 'h-control-sm gap-(--minis-gap-control-sm) px-(--minis-padding-control-sm) text-(length:--minis-font-size-subheadline-2) leading-(--minis-line-height-subheadline-2) [&_svg]:size-icon-sm',
      md: 'h-control-md gap-(--minis-gap-control-md) px-(--minis-padding-control-md) text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1) [&_svg]:size-icon-md',
      lg: 'h-control-lg gap-(--minis-gap-control-lg) px-(--minis-padding-control-lg) text-(length:--minis-font-size-text) leading-(--minis-line-height-text) [&_svg]:size-icon-lg',
    },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
})

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    Component?: ElementType
    before?: ReactNode
    after?: ReactNode
    href?: string
  }

function Button({
  variant,
  size,
  className,
  Component = 'button',
  before,
  after,
  children,
  type,
  disabled,
  onClick,
  href,
  ...props
}: ButtonProps) {
  const Root = Component ?? 'button'
  const isButton = Root === 'button'

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (!isButton && disabled) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  return (
    <Root
      data-slot="button"
      className={buttonVariants({ variant, size, className })}
      {...(isButton ? { type: type ?? 'button', disabled } : href === undefined ? {} : { href })}
      {...(!isButton && disabled ? { 'aria-disabled': true } : {})}
      onClick={handleClick}
      {...props}
    >
      {before != null ? <span data-slot="button-before">{before}</span> : null}
      {children}
      {after != null ? <span data-slot="button-after">{after}</span> : null}
    </Root>
  )
}

export { Button, buttonVariants }
export type { ButtonProps }
