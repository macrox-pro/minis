import { useCallback, useLayoutEffect, useRef } from 'react'
import type {
  ComponentProps,
  CSSProperties,
  ElementType,
  FocusEvent,
  MouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react'

import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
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
      sm: 'h-control-sm gap-gap-control-sm px-padding-control-sm text-size-subheadline-2 leading-subheadline-2 [&_svg]:size-icon-sm',
      md: 'h-control-md gap-gap-control-md px-padding-control-md text-size-subheadline-1 leading-subheadline-1 [&_svg]:size-icon-md',
      lg: 'h-control-lg gap-gap-control-lg px-padding-control-lg text-size-body leading-text [&_svg]:size-icon-lg',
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
  ],
  defaultVariants: { variant: 'primary', size: 'md', stretched: false, hover: 'auto' },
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
   * Highlight color of the `hover="glow"` layer. Unlike the stop fields it is
   * read on every variant, because the glow mode is not gradient-specific.
   * Defaults to a translucent mix of the button's own foreground color.
   */
  glow?: string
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
 * (never touch), colored by `gradient.glow`; `'none'` removes hover styling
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

type ButtonStyleVars = Partial<Record<`--minis-button-${string}`, string>>

/** Cursor-following glow bookkeeping: the latest client position and its pending frame. */
type GlowFrame = {
  /** A frame is scheduled and will write the latest position. */
  pending: boolean
  /** The root currently carries glow custom properties. */
  shown: boolean
  frame: number
  view: Window | null
  clientX: number
  clientY: number
  /** `prefers-reduced-motion: reduce` is active: the highlight stays static. */
  reducedMotion: boolean
}

/*
 * Contrast math compares against the contrast token defaults from tokens.css:
 * --minis-contrast-light (#ffffff) and --minis-contrast-dark (#09090b). If a
 * host overrides them, the picked side is still applied through the tokens,
 * but the ratio math keeps assuming these default values.
 */
const contrastLightLuminance = 1
const contrastDarkLuminance = relativeLuminance(9 / 255, 9 / 255, 11 / 255)

function linearChannel(channel: number): number {
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
}

/** WCAG relative luminance from linear-light sRGB channels. */
function linearLuminance(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG relative luminance from gamma-encoded sRGB channels. */
function relativeLuminance(r: number, g: number, b: number): number {
  return linearLuminance(linearChannel(r), linearChannel(g), linearChannel(b))
}

/** WCAG contrast ratio between two relative luminances. */
function contrastRatio(a: number, b: number): number {
  const lighter = Math.max(a, b)
  const darker = Math.min(a, b)
  return (lighter + 0.05) / (darker + 0.05)
}

/** Oklab -> linear sRGB (Björn Ottosson's published matrices). */
function oklabToLinearSrgb(l: number, a: number, b: number): [number, number, number] {
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b
  const s_ = l - 0.0894841775 * a - 1.291485548 * b
  const lCube = l_ * l_ * l_
  const mCube = m_ * m_ * m_
  const sCube = s_ * s_ * s_
  return [
    4.0767416621 * lCube - 3.3077115913 * mCube + 0.2309699292 * sCube,
    -1.2684380046 * lCube + 2.6097574011 * mCube - 0.3413193965 * sCube,
    -0.0041960863 * lCube - 0.7034186147 * mCube + 1.707614701 * sCube,
  ]
}

function clampLinearLuminance(channels: [number, number, number]): number {
  const clamped = channels.map((channel) => Math.min(1, Math.max(0, channel)))
  return linearLuminance(clamped[0] ?? 0, clamped[1] ?? 0, clamped[2] ?? 0)
}

/** Parse one CSS color component; `none` is 0 and percents scale by percentScale. */
function colorComponent(token: string, percentScale: number): number | undefined {
  if (token === 'none') return 0
  if (token.endsWith('%')) {
    const percent = Number(token.slice(0, -1))
    return Number.isFinite(percent) ? (percent / 100) * percentScale : undefined
  }
  const value = Number.parseFloat(token)
  return Number.isFinite(value) ? value : undefined
}

function channelValue(token: string): number | undefined {
  if (token === 'none') return 0
  if (token.endsWith('%')) {
    const percent = Number(token.slice(0, -1))
    return Number.isFinite(percent) ? percent / 100 : undefined
  }
  const value = Number(token)
  return Number.isFinite(value) ? value / 255 : undefined
}

/**
 * Parse the trailing alpha component of a color function; absent means opaque,
 * `none` means transparent, undefined means invalid.
 */
function alphaValue(token: string | undefined): number | undefined {
  if (token === undefined) return 1
  if (token === 'none') return 0
  if (token.endsWith('%')) {
    const percent = Number(token.slice(0, -1))
    return Number.isFinite(percent) ? percent / 100 : undefined
  }
  const value = Number(token)
  return Number.isFinite(value) ? value : undefined
}

/**
 * WCAG relative luminance of one gradient stop. Parses the plain sRGB formats
 * plus the wide-gamut formats browsers return as computed colors (oklch, oklab,
 * color(srgb)); var() references and math functions resolve through the browser
 * probe first and stay undefined here when they cannot be reduced to a color.
 * A stop with alpha below 1 is treated as unresolved: contrast cannot be
 * claimed from a translucent fill.
 */
function stopLuminance(color: string): number | undefined {
  const value = color.trim().toLowerCase()

  const hex = value.match(/^#([0-9a-f]{3,8})$/)
  const digits = hex?.[1]
  if (digits) {
    const expanded = digits.length <= 4 ? [...digits].map((d) => d + d).join('') : digits
    if (expanded.length !== 6 && expanded.length !== 8) return undefined
    if (expanded.length === 8 && parseInt(expanded.slice(6, 8), 16) / 255 < 1) return undefined
    return relativeLuminance(
      parseInt(expanded.slice(0, 2), 16) / 255,
      parseInt(expanded.slice(2, 4), 16) / 255,
      parseInt(expanded.slice(4, 6), 16) / 255,
    )
  }

  const rgb = value.match(/^rgba?\(([^)]+)\)$/)
  const rgbParts = rgb?.[1]?.split(/[\s,/]+/).filter(Boolean)
  if (rgbParts && rgbParts.length >= 3) {
    const alpha = alphaValue(rgbParts[3])
    if (alpha === undefined || alpha < 1) return undefined
    const r = channelValue(rgbParts[0] ?? '')
    const g = channelValue(rgbParts[1] ?? '')
    const b = channelValue(rgbParts[2] ?? '')
    return r === undefined || g === undefined || b === undefined ? undefined : relativeLuminance(r, g, b)
  }

  const hsl = value.match(/^hsla?\(([^)]+)\)$/)
  const hslParts = hsl?.[1]?.split(/[\s,/]+/).filter(Boolean)
  if (hslParts && hslParts.length >= 3) {
    const alpha = alphaValue(hslParts[3])
    if (alpha === undefined || alpha < 1) return undefined
    const hue = Number.parseFloat(hslParts[0] ?? '') / 360
    const saturation = Number.parseFloat(hslParts[1] ?? '') / 100
    const lightness = Number.parseFloat(hslParts[2] ?? '') / 100
    if (![hue, saturation, lightness].every(Number.isFinite)) return undefined
    const f = (n: number) => {
      const k = (n + hue * 12) % 12
      const a = saturation * Math.min(lightness, 1 - lightness)
      return lightness - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    }
    return relativeLuminance(f(0), f(8), f(4))
  }

  const oklch = value.match(/^oklch\(([^)]+)\)$/)
  const oklchParts = oklch?.[1]?.split(/[\s,/]+/).filter(Boolean)
  if (oklchParts && oklchParts.length >= 3) {
    const alpha = alphaValue(oklchParts[3])
    if (alpha === undefined || alpha < 1) return undefined
    const lightness = colorComponent(oklchParts[0] ?? '', 1)
    const chroma = colorComponent(oklchParts[1] ?? '', 0.4)
    const hueToken = oklchParts[2] ?? ''
    if (hueToken.endsWith('%')) return undefined
    const hueDeg = hueToken === 'none' ? 0 : Number.parseFloat(hueToken)
    if (lightness === undefined || chroma === undefined || !Number.isFinite(hueDeg)) return undefined
    const hue = (hueDeg * Math.PI) / 180
    return clampLinearLuminance(oklabToLinearSrgb(lightness, chroma * Math.cos(hue), chroma * Math.sin(hue)))
  }

  const oklab = value.match(/^oklab\(([^)]+)\)$/)
  const oklabParts = oklab?.[1]?.split(/[\s,/]+/).filter(Boolean)
  if (oklabParts && oklabParts.length >= 3) {
    const alpha = alphaValue(oklabParts[3])
    if (alpha === undefined || alpha < 1) return undefined
    const lightness = colorComponent(oklabParts[0] ?? '', 1)
    const a = colorComponent(oklabParts[1] ?? '', 0.4)
    const b = colorComponent(oklabParts[2] ?? '', 0.4)
    if (lightness === undefined || a === undefined || b === undefined) return undefined
    return clampLinearLuminance(oklabToLinearSrgb(lightness, a, b))
  }

  // The color space is captured on its own so srgb-linear channels skip the
  // gamma decode that plain srgb channels require. color() channels are 0..1
  // floats, not 0..255 numbers.
  const srgb = value.match(/^color\((srgb|srgb-linear)\s+([^)]+)\)$/)
  const space = srgb?.[1]
  const srgbParts = srgb?.[2]?.split(/[\s,/]+/).filter(Boolean)
  if (space && srgbParts && srgbParts.length >= 3) {
    const alpha = alphaValue(srgbParts[3])
    if (alpha === undefined || alpha < 1) return undefined
    const r = colorComponent(srgbParts[0] ?? '', 1)
    const g = colorComponent(srgbParts[1] ?? '', 1)
    const b = colorComponent(srgbParts[2] ?? '', 1)
    if (r === undefined || g === undefined || b === undefined) return undefined
    return space === 'srgb-linear' ? linearLuminance(r, g, b) : relativeLuminance(r, g, b)
  }

  return undefined
}

/**
 * Pick the contrast side with the better worst-case WCAG contrast ratio across
 * BOTH resolved stops, measured against the contrast token defaults. An unknown,
 * translucent, or otherwise unresolvable stop — including a default token stop
 * until the browser resolves it — keeps the variant default foreground instead
 * of guessing from the other end. A mixed light/dark gradient may have
 * no single accessible foreground; this picks the more readable side and does
 * not guarantee accessibility for arbitrary stops.
 */
function pickContrast(from: string | undefined, to: string | undefined): 'light' | 'dark' | undefined {
  const fromLuminance = from ? stopLuminance(from) : undefined
  const toLuminance = to ? stopLuminance(to) : undefined
  if (fromLuminance === undefined || toLuminance === undefined) return undefined
  const worstLight = Math.min(
    contrastRatio(contrastLightLuminance, fromLuminance),
    contrastRatio(contrastLightLuminance, toLuminance),
  )
  const worstDark = Math.min(
    contrastRatio(contrastDarkLuminance, fromLuminance),
    contrastRatio(contrastDarkLuminance, toLuminance),
  )
  return worstDark > worstLight ? 'dark' : 'light'
}

/**
 * Resolve any CSS color value through the browser inside the button's token
 * scope, so `var()` chains and math functions produce a concrete color string.
 * Unresolvable values (SSR, jsdom var() chains) return undefined.
 */
function probeColor(element: HTMLElement, value: string): string | undefined {
  const doc = element.ownerDocument
  if (!doc) return undefined
  const view = doc.defaultView
  if (!view || typeof view.getComputedStyle !== 'function') return undefined
  // The baseline is what the environment computes with no declaration at all.
  // When the value cannot resolve (jsdom var() chains, genuinely undefined
  // custom properties), the computed color equals that meaningless default, so
  // bail out instead of reading it.
  const baselineProbe = doc.createElement('span')
  const valueProbe = doc.createElement('span')
  element.appendChild(baselineProbe)
  element.appendChild(valueProbe)
  const baseline = view.getComputedStyle(baselineProbe).color.trim()
  valueProbe.style.color = value
  const resolved = view.getComputedStyle(valueProbe).color.trim()
  baselineProbe.remove()
  valueProbe.remove()
  return resolved === '' || resolved === baseline ? undefined : resolved
}

function resolveEffect(
  effect: ButtonEffect | undefined,
  variant: VariantProps<typeof buttonVariants>['variant'],
): { kind: ButtonEffectKind; trigger: ButtonEffectTrigger; duration?: number; color?: string } | undefined {
  if (!effect) return undefined
  const kind = typeof effect === 'string' ? effect : effect.kind
  if (kind === 'flow' && variant !== 'gradient') return undefined
  return {
    kind,
    trigger: typeof effect === 'string' ? 'always' : (effect.trigger ?? 'always'),
    duration: typeof effect === 'string' ? undefined : effect.duration,
    color: typeof effect === 'string' ? undefined : effect.color,
  }
}

type ButtonVariantProps = Omit<VariantProps<typeof buttonVariants>, 'hover'>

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
     * root, once per animation frame, without re-rendering. Leaving, a
     * cancelled pointer, or blur clears all three. Touch pointers are ignored,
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
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  onPointerCancel,
  onBlur,
  'aria-disabled': ariaDisabled,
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
  const isDisabled = Boolean(disabled || loading)
  // A caller may mark the control disabled explicitly with `aria-disabled`
  // (boolean true or the string 'true'). Derived disabled/loading always wins,
  // so a conflicting `aria-disabled={false}` cannot re-enable hover/active CSS
  // or glow tracking; otherwise the explicit value forwards unchanged.
  const isAriaDisabled = ariaDisabled === true || ariaDisabled === 'true'
  const ariaDisabledValue = isDisabled ? true : ariaDisabled
  const spinnerSize = size ?? 'md'
  const slots = buttonSlotVariants({ loading })
  const resolvedEffect = resolveEffect(effect, variant)
  // The hover stops apply only under the default 'auto' mode: an explicit
  // brighten, darken, glow, or none mode overrides gradient.hover, and
  // non-gradient variants ignore it entirely.
  const hoverMode: ButtonHoverMode = hover ?? 'auto'
  const gradientHover = variant === 'gradient' && hoverMode === 'auto' ? gradient?.hover : undefined
  const staticContrast =
    variant === 'gradient' && autoContrast && !foreground ? pickContrast(gradient?.from, gradient?.to) : undefined
  const rootNodeRef = useRef<HTMLElement | null>(null)

  useLayoutEffect(() => {
    const node = rootNodeRef.current
    if (!node) return
    if (foreground || staticContrast) {
      // The style prop owns the foreground custom property in these states.
      return
    }
    if (!autoContrast || variant !== 'gradient') {
      node.style.removeProperty('--minis-button-foreground')
      return
    }
    // Stops the parser cannot read (token defaults, var() or wide-gamut values)
    // resolve through the browser. The picked contrast token is written straight
    // onto the node: React does not own this custom property key, so re-renders
    // leave the imperative value in place until this effect runs again.
    const reprobe = () => {
      const from = probeColor(node, gradient?.from ?? 'var(--minis-primary)')
      const to = probeColor(node, gradient?.to ?? 'var(--minis-accent)')
      const pick = pickContrast(from, to)
      if (pick) node.style.setProperty('--minis-button-foreground', `var(--minis-contrast-${pick})`)
      else node.style.removeProperty('--minis-button-foreground')
    }
    reprobe()
    // Theme and accent changes rewrite the token custom properties without a
    // React render, so watch the token scopes and re-resolve when they move.
    const doc = node.ownerDocument
    const view = doc?.defaultView
    if (!view || typeof MutationObserver === 'undefined') return
    const observer = new MutationObserver(reprobe)
    const scope = node.closest('[data-minis-root], [data-minis-portal-root], [data-minis-theme], .dark')
    const targets = new Set<Node>()
    targets.add(view.document.documentElement)
    if (view.document.body) targets.add(view.document.body)
    if (scope) targets.add(scope)
    for (const target of targets) {
      observer.observe(target, {
        attributeFilter: ['class', 'style', 'data-minis-theme'],
        attributes: true,
      })
    }
    return () => observer.disconnect()
  }, [autoContrast, variant, foreground, staticContrast, gradient?.from, gradient?.to])

  // Cursor-following glow (hover='glow'). Only enabled controls track, and only
  // mouse and pen pointers: disabled, loading, and explicit aria-disabled
  // controls never track, and the hover a touch tap emulates must never leave a
  // highlight behind. The latest client position lives outside React state and
  // reaches the root once per animation frame, so tracking never re-renders.
  const tracksGlow = hoverMode === 'glow' && !isDisabled && !isAriaDisabled
  const glowRef = useRef<GlowFrame>({
    pending: false,
    shown: false,
    frame: 0,
    view: null,
    clientX: 0,
    clientY: 0,
    reducedMotion: false,
  })

  const flushGlow = useCallback(() => {
    const glow = glowRef.current
    glow.pending = false
    glow.shown = true
    const node = rootNodeRef.current
    if (!node) return
    if (!glow.reducedMotion) {
      // One layout read and two writes per frame, whatever the pointer rate.
      const rect = node.getBoundingClientRect()
      node.style.setProperty('--minis-button-cursor-x', `${glow.clientX - rect.left}px`)
      node.style.setProperty('--minis-button-cursor-y', `${glow.clientY - rect.top}px`)
    }
    // Revealed together with the first position, so the glow never flashes at
    // the fallback center before it reaches the pointer.
    node.style.setProperty('--minis-button-glow-opacity', '1')
  }, [])

  const clearGlow = useCallback(() => {
    const glow = glowRef.current
    if (glow.pending) glow.view?.cancelAnimationFrame(glow.frame)
    glow.pending = false
    glow.shown = false
    const rootStyle = rootNodeRef.current?.style
    rootStyle?.removeProperty('--minis-button-cursor-x')
    rootStyle?.removeProperty('--minis-button-cursor-y')
    rootStyle?.removeProperty('--minis-button-glow-opacity')
  }, [])

  // Leaving starts the CSS opacity fade at the last tracked position. The
  // position vars stay until the full reset above so the fading highlight does
  // not snap to the centered fallback; the opacity var is cleared so the
  // fade-out transition runs.
  const fadeGlow = useCallback(() => {
    const glow = glowRef.current
    if (!glow.pending && !glow.shown) return
    if (glow.pending) glow.view?.cancelAnimationFrame(glow.frame)
    glow.pending = false
    glow.shown = false
    rootNodeRef.current?.style.removeProperty('--minis-button-glow-opacity')
  }, [])

  useLayoutEffect(() => {
    // Losing the mode or becoming disabled/loading must not leave the tracked
    // state behind: a later re-enable would otherwise restore the highlight
    // without any pointer movement.
    if (!tracksGlow) {
      clearGlow()
      return
    }
    // Reduced motion turns the highlight into a static centered fill (see
    // motion.css), so the pointer is not tracked at all. The preference can
    // change while the page is open, hence the subscription.
    const view = rootNodeRef.current?.ownerDocument.defaultView
    if (!view || typeof view.matchMedia !== 'function') return
    const query = view.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      glowRef.current.reducedMotion = query.matches
    }
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [tracksGlow, clearGlow])

  // A frame scheduled before unmount must not run afterwards. Layout cleanup
  // runs while the root ref still points at the host node so the full reset
  // also removes retained cursor/opacity properties on unmount.
  useLayoutEffect(() => () => clearGlow(), [clearGlow])

  function trackGlow(event: ReactPointerEvent<HTMLButtonElement>) {
    if (!tracksGlow || (event.pointerType !== 'mouse' && event.pointerType !== 'pen')) return
    const glow = glowRef.current
    if (glow.reducedMotion) {
      // Static highlight: reveal it once and skip every further move.
      if (glow.shown || glow.pending) return
    } else {
      glow.clientX = event.clientX
      glow.clientY = event.clientY
    }
    if (glow.pending) return
    glow.pending = true
    const view = event.currentTarget.ownerDocument.defaultView
    if (view && typeof view.requestAnimationFrame === 'function') {
      glow.view = view
      glow.frame = view.requestAnimationFrame(flushGlow)
    } else {
      // No frame budget in this view: write on the event itself.
      glow.view = null
      flushGlow()
    }
  }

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

  const contrastValue = foreground ?? (staticContrast ? `var(--minis-contrast-${staticContrast})` : undefined)

  const styleVars: ButtonStyleVars = {
    ...(variant === 'gradient' && gradient
      ? {
          ...(gradient.from ? { '--minis-button-gradient-from': gradient.from } : {}),
          ...(gradient.to ? { '--minis-button-gradient-to': gradient.to } : {}),
          ...(gradient.deg !== undefined ? { '--minis-button-gradient-deg': `${gradient.deg}deg` } : {}),
        }
      : {}),
    // Hover stops are written only for the provided fields: the hover recipe
    // class resolves every missing field back to the main gradient value.
    ...(variant === 'gradient' && gradientHover
      ? {
          ...(gradientHover.from ? { '--minis-button-gradient-hover-from': gradientHover.from } : {}),
          ...(gradientHover.to ? { '--minis-button-gradient-hover-to': gradientHover.to } : {}),
          ...(gradientHover.deg !== undefined
            ? { '--minis-button-gradient-hover-deg': `${gradientHover.deg}deg` }
            : {}),
        }
      : {}),
    ...(contrastValue ? { '--minis-button-foreground': contrastValue } : {}),
    // The glow color is only read while the glow mode is selected.
    ...(hoverMode === 'glow' && gradient?.glow ? { '--minis-button-glow-color': gradient.glow } : {}),
    ...(resolvedEffect?.duration !== undefined
      ? { '--minis-button-effect-duration': `${resolvedEffect.duration}ms` }
      : {}),
    ...(resolvedEffect?.color ? { '--minis-button-effect-color': resolvedEffect.color } : {}),
  }

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if ((!isButton && isDisabled) || loading) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  // Caller handlers always run first, as with the swipe tracking in
  // CalendarStrip; the glow bookkeeping follows and never swallows the event.
  function handlePointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    onPointerMove?.(event)
    trackGlow(event)
  }

  function handlePointerEnter(event: ReactPointerEvent<HTMLButtonElement>) {
    onPointerEnter?.(event)
    trackGlow(event)
  }

  // Leaving, a cancelled pointer stream, and blur start the opacity fade at the
  // last tracked position without clearing the position vars. A cancelled
  // stream never delivers pointerleave, which would strand the glow if it only
  // relied on the leave event.
  function handlePointerLeave(event: ReactPointerEvent<HTMLButtonElement>) {
    onPointerLeave?.(event)
    fadeGlow()
  }

  function handlePointerCancel(event: ReactPointerEvent<HTMLButtonElement>) {
    onPointerCancel?.(event)
    fadeGlow()
  }

  function handleBlur(event: FocusEvent<HTMLButtonElement>) {
    onBlur?.(event)
    fadeGlow()
  }

  return (
    <Root
      data-slot="button"
      data-loading={loading ? '' : undefined}
      data-effect={resolvedEffect?.kind}
      data-effect-trigger={resolvedEffect?.trigger}
      data-hover={hoverMode}
      className={buttonVariants({ variant, size, stretched, hover: gradientHover ? 'stops' : hoverMode, className })}
      {...(isButton ? { type: type ?? 'button', disabled: isDisabled } : href === undefined ? {} : { href })}
      {...(ariaDisabledValue !== undefined ? { 'aria-disabled': ariaDisabledValue } : {})}
      {...(loading ? { 'aria-busy': true } : {})}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerCancel}
      onBlur={handleBlur}
      ref={setRootRef}
      style={{ ...styleVars, ...style } as CSSProperties}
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
export type {
  ButtonEffect,
  ButtonEffectKind,
  ButtonEffectTrigger,
  ButtonGradient,
  ButtonGradientHover,
  ButtonHoverMode,
  ButtonProps,
}
