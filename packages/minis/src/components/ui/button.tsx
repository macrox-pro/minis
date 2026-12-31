import { useCallback, useRef } from 'react'
import type { ComponentProps, ElementType, MouseEvent, ReactNode } from 'react'

import { useButtonContrast } from '../../hooks/use-button-contrast'
import { useButtonGlow } from '../../hooks/use-button-glow'
import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { useControllableState } from '../../lib/controllable-state'
import { useButtonGroupContext } from './button-group'
import { Spinner } from './spinner'

/*
 * Hover and active styles are gated on the enabled state with
 * `not-disabled:not-aria-disabled:` so a disabled native button and an
 * aria-disabled anchor never show hover or active feedback. The plain `hover:`
 * variant is not used for fills because it cannot carry the aria-disabled half
 * of the gate. `stops` is an internal recipe value: under the public `'auto'`
 * mode it marks a gradient Button with explicit `gradient.hover` stops, which
 * replace the default brighten hover. `'glow'` emits no utility at all: its
 * highlight is the ::after layer painted by motion.css from
 * `data-hover='glow'`.
 */
const buttonVariants = tv({
  base: 'relative inline-flex cursor-pointer items-center justify-center rounded-control font-weight-2 focus-visible:ring-2 focus-visible:ring-ring not-disabled:not-aria-disabled:active:brightness-pressed disabled:cursor-not-allowed disabled:opacity-disabled aria-disabled:cursor-not-allowed aria-disabled:opacity-disabled',
  variants: {
    variant: {
      primary: 'bg-primary text-[color:var(--minis-button-foreground,var(--minis-primary-foreground))]',
      secondary: 'bg-secondary text-[color:var(--minis-button-foreground,var(--minis-foreground))]',
      outline:
        'border border-border bg-transparent text-[color:var(--minis-button-foreground,var(--minis-foreground))]',
      ghost: 'bg-transparent text-[color:var(--minis-button-foreground,var(--minis-foreground))]',
      destructive: 'bg-destructive text-[color:var(--minis-button-foreground,var(--minis-destructive-foreground))]',
      gradient:
        'bg-[linear-gradient(var(--minis-button-gradient-deg,135deg),var(--minis-button-gradient-from,var(--minis-primary)),var(--minis-button-gradient-to,var(--minis-accent)))] text-[color:var(--minis-button-foreground,var(--minis-primary-foreground))]',
    },
    size: {
      sm: 'min-h-control-sm gap-gap-control-sm px-padding-control-sm text-size-subheadline-2 leading-subheadline-2 [&_svg]:size-icon-sm',
      md: 'min-h-control-md gap-gap-control-md px-padding-control-md text-size-subheadline-1 leading-subheadline-1 [&_svg]:size-icon-md',
      lg: 'min-h-control-lg gap-gap-control-lg px-padding-control-lg text-size-body leading-text [&_svg]:size-icon-lg',
    },
    stretched: {
      true: 'flex w-full',
      false: '',
    },
    hover: {
      auto: '',
      stops: '',
      brighten: '',
      darken: '',
      glow: '',
      none: '',
    },
    toggled: {
      true: 'ring-2 ring-current ring-inset',
      false: '',
    },
  },
  compoundVariants: [
    {
      variant: 'primary',
      hover: 'auto',
      class:
        'not-disabled:not-aria-disabled:hover:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)] not-disabled:not-aria-disabled:active:bg-[color-mix(in_oklch,var(--minis-primary)_var(--minis-hover-fill-mix),transparent)]',
    },
    {
      variant: 'secondary',
      hover: 'auto',
      class:
        'not-disabled:not-aria-disabled:hover:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))] not-disabled:not-aria-disabled:active:bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_var(--minis-hover-secondary-mix))]',
    },
    {
      variant: 'outline',
      hover: 'auto',
      class: 'not-disabled:not-aria-disabled:hover:bg-secondary not-disabled:not-aria-disabled:active:bg-secondary',
    },
    {
      variant: 'ghost',
      hover: 'auto',
      class: 'not-disabled:not-aria-disabled:hover:bg-secondary not-disabled:not-aria-disabled:active:bg-secondary',
    },
    {
      variant: 'destructive',
      hover: 'auto',
      class:
        'not-disabled:not-aria-disabled:hover:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)] not-disabled:not-aria-disabled:active:bg-[color-mix(in_oklch,var(--minis-destructive)_var(--minis-hover-fill-mix),transparent)]',
    },
    {
      hover: 'brighten',
      class: 'not-disabled:not-aria-disabled:hover:brightness-[var(--minis-button-hover-brighten,1.08)]',
    },
    {
      hover: 'darken',
      class: 'not-disabled:not-aria-disabled:hover:brightness-[var(--minis-button-hover-darken,0.92)]',
    },
    {
      variant: 'gradient',
      hover: 'auto',
      class: 'not-disabled:not-aria-disabled:hover:brightness-[var(--minis-button-hover-brighten,1.08)]',
    },
    {
      variant: 'gradient',
      hover: 'stops',
      class:
        'not-disabled:not-aria-disabled:hover:bg-[linear-gradient(var(--minis-button-gradient-hover-deg,var(--minis-button-gradient-deg,135deg)),var(--minis-button-gradient-hover-from,var(--minis-button-gradient-from,var(--minis-primary))),var(--minis-button-gradient-hover-to,var(--minis-button-gradient-to,var(--minis-accent))))]',
    },
    {
      toggled: true,
      variant: 'primary',
      class: 'bg-[color-mix(in_oklch,var(--minis-primary),var(--minis-foreground)_15%)]',
    },
    {
      toggled: true,
      variant: 'secondary',
      class: 'bg-[color-mix(in_oklch,var(--minis-secondary-background),var(--minis-foreground)_12%)]',
    },
    {
      toggled: true,
      variant: 'outline',
      class: 'bg-secondary',
    },
    {
      toggled: true,
      variant: 'ghost',
      class: 'bg-secondary',
    },
    {
      toggled: true,
      variant: 'destructive',
      class: 'bg-[color-mix(in_oklch,var(--minis-destructive),var(--minis-foreground)_15%)]',
    },
    {
      toggled: true,
      variant: 'gradient',
      class: 'aria-pressed:brightness-[0.92]',
    },
  ],
  defaultVariants: { variant: 'primary', size: 'md', stretched: false, hover: 'auto', toggled: false },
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

/** Gradient stops for `variant="gradient"`. Every field falls back to a semantic token. */
type ButtonGradient = {
  /** Start color. Defaults to `var(--minis-primary)`. */
  from?: string
  /** End color. Defaults to `var(--minis-accent)`. */
  to?: string
  /** Direction in degrees. Defaults to 135. */
  deg?: number
  /**
   * Hover stops for the gradient variant. Every missing field falls back to the
   * main gradient value. Read only while `hover` is `'auto'`; an explicit
   * `'brighten'`, `'darken'`, `'glow'`, or `'none'` mode ignores it.
   */
  hover?: ButtonGradientHover
  /**
   * A highlight color or fade settings for `hover="glow"` on any variant.
   * The default color is a translucent mix of the button's foreground.
   */
  glow?:
    | string
    | {
        color?: string
        /** Pauses before fade-in and fade-out in ms. Each defaults to 0. */
        delay?: { enter?: number; exit?: number }
        /** Duration of each fade in ms. Defaults to 334. */
        duration?: number
      }
}

/** Hover stops for `variant="gradient"`. Every field falls back to the main gradient value. */
type ButtonGradientHover = {
  /** Hover start color. Defaults to the main `from` stop. */
  from?: string
  /** Hover end color. Defaults to the main `to` stop. */
  to?: string
  /** Hover direction in degrees. Defaults to the main `deg`. */
  deg?: number
}

/**
 * Hover feedback control. `'auto'` (default) keeps the semantic hover of
 * primary/secondary/outline/ghost/destructive and gives the gradient variant a
 * brighten hover, replaced by the `gradient.hover` stops when provided.
 * `'brighten'` and `'darken'` override every hover with a brightness filter;
 * `'glow'` replaces it with a highlight that follows a mouse or pen pointer
 * (never touch), configured by `gradient.glow`. `'none'` removes hover styling
 * while focus styles stay. Disabled and aria-disabled controls never show
 * hover feedback regardless of the mode. The filter factors are
 * host-customizable through the inherited `--minis-button-hover-brighten`
 * (default 1.08) and `--minis-button-hover-darken` (default 0.92) custom
 * properties. The mode is mirrored to the `data-hover` attribute.
 */
type ButtonHoverMode = 'auto' | 'brighten' | 'darken' | 'glow' | 'none'

type ButtonEffectKind = 'sheen' | 'flow' | 'border'
type ButtonEffectTrigger = 'always' | 'hover'

/**
 * Decorative CSS-only animation. A string picks a kind with the default trigger
 * `'always'`; the object form configures trigger, duration and highlight color.
 * `flow` requires `variant="gradient"` and is ignored otherwise.
 */
type ButtonEffect =
  | ButtonEffectKind
  | {
      kind: ButtonEffectKind
      /** `'hover'` runs on hover and focus-visible. Defaults to `'always'`. */
      trigger?: ButtonEffectTrigger
      /** Period in ms. Defaults: sheen 2000, flow 3000, border 2500. */
      duration?: number
      /**
       * Highlight color; for `flow` it becomes the mid stop of the moving
       * gradient. When omitted, flow derives a visible highlight mid stop from
       * the gradient `to` stop and `--minis-primary-foreground`, so the
       * animation stays visible even when both token stops are equal.
       */
      color?: string
    }

type ButtonVariantProps = Omit<VariantProps<typeof buttonVariants>, 'hover' | 'toggled'>

type ButtonProps = ComponentProps<'button'> &
  ButtonVariantProps & {
    Component?: ElementType
    before?: ReactNode
    after?: ReactNode
    href?: string
    loading?: boolean
    /**
     * Custom gradient stops for `variant="gradient"`; the stop fields are
     * ignored for other variants. Only `glow` applies to every variant.
     */
    gradient?: ButtonGradient
    /**
     * Hover feedback mode. Defaults to `'auto'`. With `'glow'`, an enabled
     * Button tracks the mouse or pen pointer while it stays inside and writes
     * `--minis-button-cursor-x`/`--minis-button-cursor-y` (px from the
     * top-left corner) plus `--minis-button-glow-opacity: 1` straight to the
     * root, once per animation frame, without re-rendering. Leaving, pointer
     * cancellation or blur fades the glow at its last position. Disabling
     * tracking or unmounting clears all three. Touch pointers are ignored,
     * a `disabled`, `loading`, or `aria-disabled` control never tracks, and
     * `prefers-reduced-motion: reduce` keeps the pointer untracked with a
     * static centered highlight.
     */
    hover?: ButtonHoverMode
    /** Explicit foreground color. Wins over `autoContrast` and the variant default. */
    foreground?: string
    /**
     * Pick a light or dark contrast foreground by the better worst-case WCAG
     * contrast across both resolved gradient stops (measured against the
     * contrast token defaults). Explicit colors resolve synchronously; token
     * and var() stops resolve in the browser and re-resolve on theme changes.
     * Translucent stops (alpha below 1) and unsupported syntax fall back to the
     * variant default foreground instead of claiming contrast. A mixed
     * light/dark gradient gets the more readable side; accessibility is not
     * guaranteed for arbitrary stops.
     */
    autoContrast?: boolean
    /** Decorative CSS-only animation. `flow` requires `variant="gradient"`. */
    effect?: ButtonEffect
    /**
     * Controlled pressed state for a standalone native toggle button. Passing
     * any of `pressed`, `defaultPressed` or `onPressedChange` opts a native
     * button into toggle mode with `aria-pressed`; anchors and custom roots
     * stay ordinary. Inside a managed ButtonGroup the group owns the state and
     * these props are ignored.
     */
    pressed?: boolean
    /** Initial pressed state for an uncontrolled native toggle button; defaults to `false`. */
    defaultPressed?: boolean
    /** Called with the next pressed state after `onClick` when the toggle succeeds. */
    onPressedChange?: (pressed: boolean) => void
  }

type ButtonStyleVars = Partial<Record<`--minis-button-${string}`, string>>

// Omitted stops fall back to the main gradient or theme tokens in the recipe.
function setGradient(
  vars: ButtonStyleVars,
  prefix: '--minis-button-gradient' | '--minis-button-gradient-hover',
  { from, to, deg }: Pick<ButtonGradient, 'from' | 'to' | 'deg'>,
) {
  if (from) vars[`${prefix}-from`] = from
  if (to) vars[`${prefix}-to`] = to
  if (deg !== undefined) vars[`${prefix}-deg`] = `${deg}deg`
}

function isTime(value: number | undefined): value is number {
  return value !== undefined && Number.isFinite(value) && value >= 0
}

function setGlow(vars: ButtonStyleVars, glow: NonNullable<ButtonGradient['glow']>) {
  const { color, delay, duration } = typeof glow === 'string' ? { color: glow } : glow
  if (color) vars['--minis-button-glow-color'] = color
  if (isTime(delay?.enter)) vars['--minis-button-glow-enter-delay'] = `${delay.enter}ms`
  if (isTime(delay?.exit)) vars['--minis-button-glow-exit-delay'] = `${delay.exit}ms`
  if (isTime(duration)) vars['--minis-button-glow-duration'] = `${duration}ms`
}

function resolveEffect(effect: ButtonEffect | undefined, isGradient: boolean) {
  if (!effect) return undefined
  const options = typeof effect === 'string' ? { kind: effect } : effect
  if (options.kind === 'flow' && !isGradient) return undefined
  return options
}

// Callers see the previous glow state before tracking or fading begins.
function withGlow<E>(handler: ((event: E) => void) | undefined, update: (event: E) => void) {
  if (!handler) return update
  return (event: E) => {
    handler(event)
    update(event)
  }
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
  pressed,
  defaultPressed,
  onPressedChange,
  onClick,
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  onPointerCancel,
  onBlur,
  'aria-disabled': ariaDisabled,
  'aria-pressed': ariaPressed,
  href,
  gradient,
  hover,
  foreground,
  autoContrast = false,
  effect,
  style,
  ref,
  ...props
}: ButtonProps) {
  const Root = Component ?? 'button'
  const isButton = Root === 'button'
  const group = useButtonGroupContext()
  const managed = isButton && group != null && typeof props.value === 'string' ? { group, value: props.value } : null
  const isToggle =
    isButton &&
    managed == null &&
    (pressed !== undefined || defaultPressed !== undefined || onPressedChange !== undefined)
  const isDisabled = Boolean(disabled || loading || (managed?.group.disabled ?? false))
  // Native disabled and loading take precedence over an explicit aria-disabled.
  const ariaDisabledValue = isDisabled ? true : ariaDisabled
  const isAriaDisabled = ariaDisabledValue === true || ariaDisabledValue === 'true'
  const slots = buttonSlotVariants({ loading })
  const isGradient = variant === 'gradient'
  const hoverMode = hover ?? 'auto'
  const gradientHover = isGradient && hoverMode === 'auto' ? gradient?.hover : undefined
  const resolvedEffect = resolveEffect(effect, isGradient)

  const rootNodeRef = useRef<HTMLElement | null>(null)
  const contrastValue = useButtonContrast(
    rootNodeRef,
    isGradient && autoContrast,
    foreground,
    gradient?.from,
    gradient?.to,
  )
  const glow = useButtonGlow(rootNodeRef, hoverMode === 'glow' && !isAriaDisabled)
  const [uncontrolledPressed, setUncontrolledPressed] = useControllableState<boolean>({
    value: isToggle ? pressed : undefined,
    defaultValue: defaultPressed ?? false,
    onChange: isToggle ? onPressedChange : undefined,
  })
  const isPressed = managed != null ? managed.group.isPressed(managed.value) : isToggle ? uncontrolledPressed : false
  const isToggled = (managed != null || isToggle) && isPressed
  const ariaPressedValue = managed != null || isToggle ? isPressed : ariaPressed

  const setRootRef = useCallback(
    (node: HTMLButtonElement | null) => {
      rootNodeRef.current = node
      // React 19 callback refs may return a cleanup; pass it through so the
      // caller's cleanup still runs on ref replacement and unmount.
      if (typeof ref === 'function') return ref(node)
      if (ref) ref.current = node
      return undefined
    },
    [ref],
  )

  const styleVars: ButtonStyleVars = {}
  if (isGradient && gradient) setGradient(styleVars, '--minis-button-gradient', gradient)
  if (gradientHover) setGradient(styleVars, '--minis-button-gradient-hover', gradientHover)
  if (contrastValue) styleVars['--minis-button-foreground'] = contrastValue
  if (hoverMode === 'glow' && gradient?.glow) setGlow(styleVars, gradient.glow)
  if (resolvedEffect?.duration !== undefined) {
    styleVars['--minis-button-effect-duration'] = `${resolvedEffect.duration}ms`
  }
  if (resolvedEffect?.color) styleVars['--minis-button-effect-color'] = resolvedEffect.color

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if ((!isButton && isDisabled) || loading) {
      event.preventDefault()
      return
    }
    onClick?.(event)
    if (event.defaultPrevented || (managed == null && !isToggle) || isDisabled || isAriaDisabled) return
    if (managed != null) managed.group.toggle(managed.value)
    else setUncontrolledPressed((previous) => !previous)
  }

  return (
    <Root
      data-slot="button"
      data-loading={loading ? '' : undefined}
      data-effect={resolvedEffect?.kind}
      data-effect-trigger={resolvedEffect && (resolvedEffect.trigger ?? 'always')}
      data-hover={hoverMode}
      className={buttonVariants({
        variant,
        size,
        stretched,
        hover: gradientHover ? 'stops' : hoverMode,
        toggled: isToggled,
        className,
      })}
      {...(isButton ? { type: type ?? 'button', disabled: isDisabled } : href === undefined ? {} : { href })}
      {...(ariaDisabledValue !== undefined ? { 'aria-disabled': ariaDisabledValue } : {})}
      {...(ariaPressedValue !== undefined ? { 'aria-pressed': ariaPressedValue } : {})}
      {...(loading ? { 'aria-busy': true } : {})}
      onClick={handleClick}
      onPointerMove={withGlow(onPointerMove, glow.track)}
      onPointerEnter={withGlow(onPointerEnter, glow.track)}
      onPointerLeave={withGlow(onPointerLeave, glow.fade)}
      onPointerCancel={withGlow(onPointerCancel, glow.fade)}
      onBlur={withGlow(onBlur, glow.fade)}
      ref={setRootRef}
      style={{ ...styleVars, ...style }}
      {...props}
    >
      {loading ? <Spinner size={size ?? 'md'} aria-hidden="true" className={slots.spinner()} /> : null}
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
export type {
  ButtonEffect,
  ButtonEffectKind,
  ButtonEffectTrigger,
  ButtonGradient,
  ButtonGradientHover,
  ButtonHoverMode,
  ButtonProps,
}
