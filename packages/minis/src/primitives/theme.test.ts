import { describe, expect, it } from 'vitest'

import {
  fromTelegramThemeParams,
  fromUnibridgeThemeColors,
  resolveAccentOverrides,
  resolveMinisThemeCssVars,
} from './theme'

describe('theme helpers', () => {
  it('maps all 15 Telegram ThemeParams fields into MinisThemeOverrides', () => {
    const mapped = fromTelegramThemeParams({
      bg_color: '#17212b',
      secondary_bg_color: '#232e3c',
      section_bg_color: '#1e2833',
      header_bg_color: '#17212b',
      bottom_bar_bg_color: '#101820',
      text_color: '#f5f5f5',
      hint_color: '#708499',
      subtitle_text_color: '#7f91a4',
      section_header_text_color: '#6ab3f3',
      link_color: '#6ab3f3',
      button_color: '#5288c1',
      button_text_color: '#ffffff',
      accent_text_color: '#6ab2f2',
      destructive_text_color: '#ec3942',
      section_separator_color: '#0d141c',
    })

    expect(mapped).toEqual({
      background: '#17212b',
      secondaryBackground: '#232e3c',
      surface: '#1e2833',
      headerBackground: '#17212b',
      bottomBar: '#101820',
      foreground: '#f5f5f5',
      mutedForeground: '#708499',
      subtitle: '#7f91a4',
      sectionHeader: '#6ab3f3',
      link: '#6ab3f3',
      primary: '#5288c1',
      primaryForeground: '#ffffff',
      accent: '#6ab2f2',
      destructive: '#ec3942',
      border: '#0d141c',
    })
  })

  it('omits empty strings and handles nullish inputs cleanly', () => {
    expect(fromTelegramThemeParams(null)).toEqual({})
    expect(fromTelegramThemeParams({ bg_color: '   ', button_color: '#2563eb' })).toEqual({
      primary: '#2563eb',
    })
    expect(fromUnibridgeThemeColors({ button: '#10b981', text: '#111827' })).toEqual({
      primary: '#10b981',
      foreground: '#111827',
    })
  })

  it('resolves string and object accent shorthands', () => {
    expect(resolveAccentOverrides('#7c3aed')).toEqual({
      primary: '#7c3aed',
      accent: '#7c3aed',
      link: '#7c3aed',
      ring: '#7c3aed',
    })

    expect(
      resolveAccentOverrides({
        primary: '#059669',
        foreground: '#ecfdf5',
        text: '#10b981',
        link: '#34d399',
      }),
    ).toEqual({
      primary: '#059669',
      primaryForeground: '#ecfdf5',
      accentForeground: '#ecfdf5',
      accent: '#10b981',
      link: '#34d399',
      ring: '#10b981',
    })
  })

  it('gives explicit theme overrides precedence over accent shorthand', () => {
    const vars = resolveMinisThemeCssVars({
      accent: '#7c3aed',
      theme: {
        link: '#0ea5e9',
        background: '#0f172a',
      },
    })

    expect(vars).toEqual({
      '--minis-override-primary': '#7c3aed',
      '--minis-override-accent': '#7c3aed',
      '--minis-override-ring': '#7c3aed',
      '--minis-override-link': '#0ea5e9',
      '--minis-override-background': '#0f172a',
    })
  })

  it('maps a success theme override onto --minis-override-success', () => {
    expect(resolveMinisThemeCssVars({ theme: { success: '#15803d' } })).toEqual({
      '--minis-override-success': '#15803d',
    })
  })

  it('omits a non-string Telegram ThemeParams field', () => {
    expect(fromTelegramThemeParams({ bg_color: 1 as never })).toEqual({})
  })

  it('keeps non-hex trimmed CSS color strings in fromTelegramThemeParams', () => {
    expect(fromTelegramThemeParams({ bg_color: ' rebeccapurple ' })).toEqual({
      background: 'rebeccapurple',
    })
  })

  it('resolves a foreground-only accent object without setting primary', () => {
    expect(resolveAccentOverrides({ foreground: '#ecfdf5' })).toEqual({
      primaryForeground: '#ecfdf5',
      accentForeground: '#ecfdf5',
    })
  })

  it('maps all 15 Unibridge ThemeColorSlot fields and omits whitespace separator', () => {
    const mapped = fromUnibridgeThemeColors({
      background: '#17212b',
      secondaryBackground: '#232e3c',
      sectionBackground: '#1e2833',
      headerBackground: '#17212b',
      bottomBar: '#101820',
      text: '#f5f5f5',
      hint: '#708499',
      subtitle: '#7f91a4',
      sectionHeaderText: '#6ab3f3',
      link: '#6ab3f3',
      button: '#5288c1',
      buttonText: '#ffffff',
      accentText: '#6ab2f2',
      destructive: '#ec3942',
      separator: '#0d141c',
    })

    expect(mapped).toEqual({
      background: '#17212b',
      secondaryBackground: '#232e3c',
      surface: '#1e2833',
      headerBackground: '#17212b',
      bottomBar: '#101820',
      foreground: '#f5f5f5',
      mutedForeground: '#708499',
      subtitle: '#7f91a4',
      sectionHeader: '#6ab3f3',
      link: '#6ab3f3',
      primary: '#5288c1',
      primaryForeground: '#ffffff',
      accent: '#6ab2f2',
      destructive: '#ec3942',
      border: '#0d141c',
    })

    expect(fromUnibridgeThemeColors({ button: '#5288c1', separator: '   ' })).toEqual({
      primary: '#5288c1',
    })
  })
})
