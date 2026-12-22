import type { ThemeColors } from '@unibridge/core'

/**
 * Semantic color overrides accepted by `<MinisProvider theme={...} />`.
 * Every key maps to a `--minis-override-*` CSS custom property taking highest
 * precedence over host `--ub-theme-*` values and Minis light/dark defaults.
 */
export interface MinisThemeOverrides {
  background?: string
  secondaryBackground?: string
  surface?: string
  headerBackground?: string
  bottomBar?: string
  foreground?: string
  mutedForeground?: string
  subtitle?: string
  sectionHeader?: string
  primary?: string
  primaryForeground?: string
  accent?: string
  accentForeground?: string
  link?: string
  destructive?: string
  destructiveForeground?: string
  success?: string
  successForeground?: string
  border?: string
  ring?: string
}

/**
 * Accent color override shorthand for `<MinisProvider accent={...} />`.
 * Pass a single CSS color string to tint primary, accent, link, and focus ring together,
 * or pass a structured object for fine-grained control.
 */
export type MinisAccent =
  | string
  | {
      primary?: string
      foreground?: string
      text?: string
      link?: string
      ring?: string
    }

/**
 * Telegram WebApps `ThemeParams` shape (https://core.telegram.org/bots/webapps#themeparams).
 * All 15 Bot API fields are optional `#RRGGBB` strings.
 */
export interface TelegramThemeParamsInput {
  bg_color?: string
  secondary_bg_color?: string
  section_bg_color?: string
  header_bg_color?: string
  bottom_bar_bg_color?: string
  text_color?: string
  hint_color?: string
  subtitle_text_color?: string
  section_header_text_color?: string
  link_color?: string
  button_color?: string
  button_text_color?: string
  accent_text_color?: string
  destructive_text_color?: string
  section_separator_color?: string
}

const THEME_OVERRIDE_CSS_VARS: Readonly<Record<keyof MinisThemeOverrides, string>> = Object.freeze({
  background: '--minis-override-background',
  secondaryBackground: '--minis-override-secondary-background',
  surface: '--minis-override-surface',
  headerBackground: '--minis-override-header-background',
  bottomBar: '--minis-override-bottom-bar',
  foreground: '--minis-override-foreground',
  mutedForeground: '--minis-override-muted-foreground',
  subtitle: '--minis-override-subtitle',
  sectionHeader: '--minis-override-section-header',
  primary: '--minis-override-primary',
  primaryForeground: '--minis-override-primary-foreground',
  accent: '--minis-override-accent',
  accentForeground: '--minis-override-accent-foreground',
  link: '--minis-override-link',
  destructive: '--minis-override-destructive',
  destructiveForeground: '--minis-override-destructive-foreground',
  success: '--minis-override-success',
  successForeground: '--minis-override-success-foreground',
  border: '--minis-override-border',
  ring: '--minis-override-ring',
})

function nonEmpty(value: string | undefined): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

/**
 * Maps Telegram WebApps `ThemeParams` into semantic `MinisThemeOverrides`.
 * Empty or undefined fields are omitted so lower precedence layers stay intact.
 */
export function fromTelegramThemeParams(params: TelegramThemeParamsInput | null | undefined): MinisThemeOverrides {
  if (!params) return {}
  const overrides: MinisThemeOverrides = {}

  const entries: Array<[keyof MinisThemeOverrides, string | undefined]> = [
    ['background', params.bg_color],
    ['secondaryBackground', params.secondary_bg_color],
    ['surface', params.section_bg_color],
    ['headerBackground', params.header_bg_color],
    ['bottomBar', params.bottom_bar_bg_color],
    ['foreground', params.text_color],
    ['mutedForeground', params.hint_color],
    ['subtitle', params.subtitle_text_color],
    ['sectionHeader', params.section_header_text_color],
    ['link', params.link_color],
    ['primary', params.button_color],
    ['primaryForeground', params.button_text_color],
    ['accent', params.accent_text_color],
    ['destructive', params.destructive_text_color],
    ['border', params.section_separator_color],
  ]

  for (const [key, raw] of entries) {
    const value = nonEmpty(raw)
    if (value !== undefined) overrides[key] = value
  }

  return overrides
}

/**
 * Maps `@unibridge/core` `ThemeColors` into semantic `MinisThemeOverrides`.
 */
export function fromUnibridgeThemeColors(colors: ThemeColors | null | undefined): MinisThemeOverrides {
  if (!colors) return {}
  const overrides: MinisThemeOverrides = {}

  const entries: Array<[keyof MinisThemeOverrides, string | undefined]> = [
    ['background', colors.background],
    ['secondaryBackground', colors.secondaryBackground],
    ['surface', colors.sectionBackground],
    ['headerBackground', colors.headerBackground],
    ['bottomBar', colors.bottomBar],
    ['foreground', colors.text],
    ['mutedForeground', colors.hint],
    ['subtitle', colors.subtitle],
    ['sectionHeader', colors.sectionHeaderText],
    ['link', colors.link],
    ['primary', colors.button],
    ['primaryForeground', colors.buttonText],
    ['accent', colors.accentText],
    ['destructive', colors.destructive],
    ['border', colors.separator],
  ]

  for (const [key, raw] of entries) {
    const value = nonEmpty(raw)
    if (value !== undefined) overrides[key] = value
  }

  return overrides
}

/**
 * Normalizes `accent` shorthand into partial `MinisThemeOverrides`.
 */
export function resolveAccentOverrides(accent: MinisAccent | null | undefined): MinisThemeOverrides {
  if (!accent) return {}
  if (typeof accent === 'string') {
    const color = nonEmpty(accent)
    if (!color) return {}
    return {
      primary: color,
      accent: color,
      link: color,
      ring: color,
    }
  }

  const overrides: MinisThemeOverrides = {}
  const primary = nonEmpty(accent.primary)
  const foreground = nonEmpty(accent.foreground)
  const text = nonEmpty(accent.text)
  const link = nonEmpty(accent.link)
  const ring = nonEmpty(accent.ring)

  if (primary) overrides.primary = primary
  if (foreground) {
    overrides.primaryForeground = foreground
    overrides.accentForeground = foreground
  }
  if (text ?? primary) overrides.accent = text ?? primary
  if (link ?? primary) overrides.link = link ?? primary
  if (ring ?? text ?? primary) overrides.ring = ring ?? text ?? primary

  return overrides
}

/**
 * Computes scoped `--minis-override-*` CSS custom properties from `accent` and `theme`.
 * Explicit `theme` keys take precedence over `accent` shorthand.
 */
export function resolveMinisThemeCssVars(input: {
  accent?: MinisAccent
  theme?: MinisThemeOverrides
}): Record<string, string> {
  const merged: MinisThemeOverrides = {
    ...resolveAccentOverrides(input.accent),
  }

  if (input.theme) {
    for (const key of Object.keys(THEME_OVERRIDE_CSS_VARS) as Array<keyof MinisThemeOverrides>) {
      const value = nonEmpty(input.theme[key])
      if (value !== undefined) merged[key] = value
    }
  }

  const vars: Record<string, string> = {}
  for (const [key, cssVar] of Object.entries(THEME_OVERRIDE_CSS_VARS) as Array<[keyof MinisThemeOverrides, string]>) {
    const value = merged[key]
    if (value !== undefined) vars[cssVar] = value
  }

  return vars
}
