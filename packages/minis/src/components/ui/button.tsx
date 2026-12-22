import type { ComponentProps, ElementType, MouseEvent, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { Spinner } from './spinner'

const buttonVariants = tv({
  base: 'relative inline-flex items-center justify-center rounded-control font-(weight:--minis-font-weight-2) focus-visible:ring-2 focus-visible:ring-ring active:brightness-(--minis-pressed-brightness) disabled:opacity-(--minis-opacity-disabled) aria-disabled:opacity-(--minis-opacity-disabled)',
  variants: {
    variant: {
      primary:
        'bg-primary text-primary-foreground hover:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)] active:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)]',
      secondary:
        'bg-secondary text-foreground hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] active:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]',
      outline: 'border border-border bg-transparent text-foreground hover:bg-secondary active:bg-secondary',
      ghost: 'bg-transparent text-foreground hover:bg-secondary active:bg-secondary',
      destructive:
        'bg-destructive text-destructive-foreground hover:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)] active:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)]',
    },
    size: {
      sm: 'h-control-sm gap-(--minis-gap-control-sm) px-(--minis-padding-control-sm) text-(length:--minis-font-size-subheadline-2) leading-(--minis-line-height-subheadline-2) [&_svg]:size-icon-sm',
      md: 'h-control-md gap-(--minis-gap-control-md) px-(--minis-padding-control-md) text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1) [&_svg]:size-icon-md',
      lg: 'h-control-lg gap-(--minis-gap-control-lg) px-(--minis-padding-control-lg) text-(length:--minis-font-size-text) leading-(--minis-line-height-text) [&_svg]:size-icon-lg',
    },
    stretched: {
      true: 'flex w-full',
      false: '',
    },
  },
  defaultVariants: { variant: 'primary', size: 'md', stretched: false },
})

const buttonSlotRecipe = defineVariants({
  slots: {
    before: '',
    label: '',
    after: '',
    spinner: 'absolute size-icon-md text-current [&_svg]:size-icon-md',
  },
  variants: {
    loading: {
      true: { before: 'invisible', label: 'invisible', after: 'invisible' },
      false: {},
    },
  },
  defaultVariants: { loading: false },
})

const buttonSlotVariants = tv(buttonSlotRecipe)

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    Component?: ElementType
    before?: ReactNode
    after?: ReactNode
    href?: string
    loading?: boolean
  }

function Button({
  variant,
  size,
  stretched,
  className,
  Component = 'button',
  before,
  after,
  children,
  type,
  disabled,
  loading = false,
  onClick,
  href,
  ...props
}: ButtonProps) {
  const Root = Component ?? 'button'
  const isButton = Root === 'button'
  const isDisabled = Boolean(disabled || loading)
  const spinnerSize = size ?? 'md'
  const slots = buttonSlotVariants({ loading })

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if ((!isButton && isDisabled) || loading) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  return (
    <Root
      data-slot="button"
      data-loading={loading ? '' : undefined}
      className={buttonVariants({ variant, size, stretched, className })}
      {...(isButton ? { type: type ?? 'button', disabled: isDisabled } : href === undefined ? {} : { href })}
      {...(!isButton && isDisabled ? { 'aria-disabled': true } : {})}
      {...(loading ? { 'aria-busy': true } : {})}
      onClick={handleClick}
      {...props}
    >
      {loading ? <Spinner size={spinnerSize} aria-hidden="true" className={slots.spinner()} /> : null}
      {before != null ? (
        <span data-slot="button-before" className={slots.before() || undefined}>
          {before}
        </span>
      ) : null}
      <span data-slot="button-label" className={slots.label() || undefined}>
        {children}
      </span>
      {after != null ? (
        <span data-slot="button-after" className={slots.after() || undefined}>
          {after}
        </span>
      ) : null}
    </Root>
  )
}

export { Button, buttonVariants }
export type { ButtonProps }
