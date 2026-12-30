import type { MinisColorScheme } from '@macrox-pro/minis'

export const THEME_STORAGE_KEY = 'minis-docs-color-scheme'

export function readStoredScheme(): MinisColorScheme {
  if (typeof window === 'undefined') return 'auto'
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'auto') return stored
  } catch {
    // Storage can be unavailable in restricted webviews.
  }
  return 'auto'
}
