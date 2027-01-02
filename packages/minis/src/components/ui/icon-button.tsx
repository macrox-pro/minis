import type { ComponentProps, ElementType, MouseEvent, ReactElement } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const iconButtonVariants = tv({
  base: 'inline-flex shrink-0 cursor-pointer items-center justify-center text-size-body leading-text font-weight-3 text-foreground focus-visible:ring-2 focus-visible:ring-ring active:brightness-pressed disabled:opacity-disabled',
  variants: {
    size: {
      sm: 'size-control-sm [&_svg]:size-icon-sm',
      md: 'size-control-md [&_svg]:size-icon-md',
      lg: 'size-control-lg [&_svg]:size-icon-lg',
    },
    shape: {
      square: 'rounded-control',
      circle: 'rounded-full',
    },
    variant: {
      secondary:
        'bg-secondary hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]',
      ghost:
        'bg-transparent hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]',
    },
  },
  defaultVariants: { size: 'md', shape: 'square', variant: 'secondary' },
})

type IconButtonBaseProps = VariantProps<typeof iconButtonVariants>

/** Native button root (the default); caller supplies an accessible name. */
type IconButtonButtonProps = ComponentProps<'button'> &
  IconButtonBaseProps & {
    Component?: 'button'
    href?: never
  }

/**
 * Anchor root, inferred from `href` or selected with `Component="a"`.
 * `disabled` blocks activation and marks the link `aria-disabled`.
 */
type IconButtonAnchorProps = ComponentProps<'a'> &
  IconButtonBaseProps & {
    Component?: 'a'
    disabled?: boolean
  } & ({ href: string } | { Component: 'a'; href?: string })

/** Custom root: props, ref and handlers are inferred from `Component`. */
type IconButtonCustomProps<C extends ElementType> = ComponentProps<NoInfer<C>> &
  IconButtonBaseProps & {
    Component: C
    /** Blocks activation and marks the root `aria-disabled`. */
    disabled?: boolean
  }

/** The native button and anchor shapes; custom roots infer from `Component`. */
type IconButtonProps = IconButtonButtonProps | IconButtonAnchorProps

type IconButtonClickHandler = {
  bivarianceHack(event: MouseEvent<HTMLElement>): void
}['bivarianceHack']

type IconButtonImplementationProps = IconButtonBaseProps & {
  Component?: ElementType
  href?: string
  disabled?: boolean
  type?: string
  className?: string
  'aria-disabled'?: boolean | 'true' | 'false'
  onClick?: IconButtonClickHandler
}

/**
 * An icon-only button with a square or circular shape and secondary or ghost fill.
 * Renders a native button by default, an anchor when `href` is set, or the
 * element passed through `Component`. Always supply an accessible name.
 */
function IconButton<C extends ElementType = never>(props: IconButtonCustomProps<C>): ReactElement
function IconButton(props: IconButtonAnchorProps): ReactElement
function IconButton(props: IconButtonButtonProps): ReactElement
function IconButton(input: IconButtonImplementationProps): ReactElement {
  const {
    size,
    shape,
    variant,
    className,
    Component,
    href,
    type,
    disabled,
    'aria-disabled': ariaDisabled,
    onClick,
    ...props
  } = input
  const Root = Component ?? (href === undefined ? 'button' : 'a')
  const isButton = Root === 'button'
  const ariaDisabledValue = !isButton && disabled ? true : ariaDisabled

  function handleClick(event: MouseEvent<HTMLElement>) {
    if (!isButton && disabled) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  return (
    <Root
      data-slot="icon-button"
      className={iconButtonVariants({ size, shape, variant, className })}
      {...(isButton
        ? { type: type ?? 'button', disabled }
        : {
            ...(href === undefined ? {} : { href }),
            ...(type === undefined ? {} : { type }),
          })}
      {...(ariaDisabledValue !== undefined ? { 'aria-disabled': ariaDisabledValue } : {})}
      onClick={handleClick}
      {...props}
    />
  )
}

export { IconButton, iconButtonVariants }
export type { IconButtonProps }
