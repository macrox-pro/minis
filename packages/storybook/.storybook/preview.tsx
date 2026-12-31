import type { Preview } from '@storybook/react-vite'
import type { Bridge, ColorScheme, ThemeFeature } from '@unibridge/core'
import { createMockBridge } from '@unibridge/core/mock'
import { lazy, useEffect, useRef } from 'react'

import { fromTelegramThemeParams } from '../../minis/src/index'
import { MinisProvider } from '../../minis/src/unibridge'
import type { MinisAccent, MinisColorScheme, MinisThemeOverrides } from '../../minis/src/index'
import { MinisDocsContainer } from './docs-container'
import './storybook.css'

type StorybookHostTheme = ThemeFeature & {
  setScheme: (scheme: ColorScheme) => void
}

function createStorybookHostTheme(initial: ColorScheme): StorybookHostTheme {
  let current = initial
  const listeners = new Set<(scheme: ColorScheme) => void>()

  return {
    colorScheme: () => current,
    colors: () => undefined,
    subscribe(handler) {
      listeners.add(handler)
      return () => {
        listeners.delete(handler)
      }
    },
    setScheme(scheme) {
      if (current === scheme) return
      current = scheme
      for (const handler of listeners) handler(current)
    },
  }
}

const ACCENT_PRESETS: Record<string, { accent?: MinisAccent; theme?: MinisThemeOverrides }> = {
  default: {},
  violet: { accent: '#7c3aed' },
  emerald: { accent: '#059669' },
  rose: { accent: '#e11d48' },
  'telegram-night': {
    theme: fromTelegramThemeParams({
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
    }),
  },
}

const preview: Preview = {
  tags: ['autodocs'],
  globalTypes: {
    colorScheme: {
      description: 'MINIS color scheme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'auto', title: 'Auto (Host)' },
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    accentPreset: {
      description: 'MINIS accent / Telegram ThemeParams preset',
      toolbar: {
        title: 'Accent',
        icon: 'paintbrush',
        items: [
          { value: 'default', title: 'Default' },
          { value: 'violet', title: 'Violet (#7c3aed)' },
          { value: 'emerald', title: 'Emerald (#059669)' },
          { value: 'rose', title: 'Rose (#e11d48)' },
          { value: 'telegram-night', title: 'Telegram Night ThemeParams' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    colorScheme: 'light',
    accentPreset: 'default',
  },
  decorators: [
    (Story, context) => {
      const rawScheme = context.globals['colorScheme']
      const scheme: MinisColorScheme = rawScheme === 'dark' || rawScheme === 'auto' ? rawScheme : 'light'
      const mockHostScheme = scheme === 'auto' ? 'dark' : scheme
      const presetKey = String(context.globals['accentPreset'] ?? 'default')
      const preset = ACCENT_PRESETS[presetKey] ?? {}
      const hostThemeRef = useRef<StorybookHostTheme | null>(null)
      const bridgeRef = useRef<Bridge | null>(null)
      if (!hostThemeRef.current) hostThemeRef.current = createStorybookHostTheme(mockHostScheme)
      if (!bridgeRef.current) {
        bridgeRef.current = createMockBridge({
          platform: 'telegram',
          features: { theme: hostThemeRef.current },
        })
      }
      const hostTheme = hostThemeRef.current
      const bridge = bridgeRef.current

      useEffect(() => {
        hostTheme.setScheme(mockHostScheme)
      }, [hostTheme, mockHostScheme])

      // Inline Docs stories share one document, including examples with forced schemes.
      return (
        <MinisProvider
          syncDocumentTheme={context.viewMode !== 'docs'}
          colorScheme={scheme}
          accent={preset.accent}
          theme={preset.theme}
          unibridge={{ bridge, controls: { eagerFallback: true } }}
          className={
            context.viewMode === 'docs' ? 'p-space-4 text-foreground' : 'min-h-screen p-space-4 text-foreground'
          }
        >
          <Story />
        </MinisProvider>
      )
    },
  ],
  parameters: {
    layout: 'fullscreen',
    docs: { container: MinisDocsContainer, page: lazy(() => import('../src/docs-page')) },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
}

export default preview
