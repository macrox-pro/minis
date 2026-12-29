import type { ThemeColors } from '@unibridge/core'

import { nonEmpty } from '../primitives/theme'
import type { MinisThemeOverrides } from '../primitives/theme'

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
