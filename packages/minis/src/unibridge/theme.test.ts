import { describe, expect, it } from 'vitest'

import { fromUnibridgeThemeColors } from './theme'

describe('fromUnibridgeThemeColors', () => {
  it('maps all 15 Unibridge ThemeColorSlot fields and omits whitespace values', () => {
    expect(
      fromUnibridgeThemeColors({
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
      }),
    ).toEqual({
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

    expect(fromUnibridgeThemeColors(null)).toEqual({})
    expect(fromUnibridgeThemeColors({ button: '#10b981', text: '#111827' })).toEqual({
      primary: '#10b981',
      foreground: '#111827',
    })
    expect(fromUnibridgeThemeColors({ button: '#5288c1', separator: '   ' })).toEqual({
      primary: '#5288c1',
    })
  })
})
