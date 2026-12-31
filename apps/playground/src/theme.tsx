import { fromTelegramThemeParams } from '@macrox-pro/minis'
import type { MinisAccent, MinisColorScheme, MinisThemeOverrides } from '@macrox-pro/minis'
import { MinisProvider } from '@macrox-pro/minis/unibridge'
import type { Bridge } from '@unibridge/core'
import { createMockBridge } from '@unibridge/core/mock'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type PlaygroundPreset = {
  key: string
  label: string
  description: string
  accent?: MinisAccent
  theme?: MinisThemeOverrides
}

const TELEGRAM_DAY_THEME = fromTelegramThemeParams({
  bg_color: '#ffffff',
  secondary_bg_color: '#f4f4f5',
  section_bg_color: '#ffffff',
  header_bg_color: '#ffffff',
  bottom_bar_bg_color: '#ffffff',
  text_color: '#1f1f1f',
  hint_color: '#707579',
  subtitle_text_color: '#707579',
  section_header_text_color: '#2563eb',
  link_color: '#2563eb',
  button_color: '#2563eb',
  button_text_color: '#ffffff',
  accent_text_color: '#2563eb',
  destructive_text_color: '#dc2626',
  section_separator_color: '#e4e4e7',
})

const TELEGRAM_NIGHT_THEME = fromTelegramThemeParams({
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

export const PLAYGROUND_PRESETS: readonly PlaygroundPreset[] = [
  {
    key: 'host',
    label: 'Host defaults',
    description: 'No overrides; host palette and MINIS defaults.',
  },
  { key: 'violet', label: 'Accent: Violet', description: 'Structured accent override #7c3aed.', accent: '#7c3aed' },
  { key: 'emerald', label: 'Accent: Emerald', description: 'Structured accent override #059669.', accent: '#059669' },
  { key: 'rose', label: 'Accent: Rose', description: 'Structured accent override #e11d48.', accent: '#e11d48' },
  {
    key: 'telegram-day',
    label: 'Telegram Day ThemeParams',
    description: 'Telegram ThemeParams mapped to MINIS overrides.',
    theme: TELEGRAM_DAY_THEME,
  },
  {
    key: 'telegram-night',
    label: 'Telegram Night ThemeParams',
    description: 'Telegram ThemeParams mapped to MINIS overrides.',
    theme: TELEGRAM_NIGHT_THEME,
  },
  {
    key: 'custom',
    label: 'Custom accent',
    description: 'Accent picker overrides primary, accent, link and ring.',
  },
]

export type PlaygroundHostMode = 'auto' | 'browser' | 'telegram' | 'vk' | 'ok' | 'max'

export const HOST_PREVIEW_OPTIONS: readonly { value: PlaygroundHostMode; label: string; description: string }[] = [
  {
    value: 'auto',
    label: 'Real host / browser',
    description: 'Detect the current host; browser fallback outside a Mini App.',
  },
  {
    value: 'browser',
    label: 'Mock browser PWA',
    description: 'Mock browser fixture with device storage and geolocation.',
  },
  {
    value: 'telegram',
    label: 'Mock Telegram',
    description: 'Mock Telegram fixture: native controls, dialogs, haptics, QR and phone.',
  },
  {
    value: 'vk',
    label: 'Mock VK',
    description: 'Mock VK fixture: share, location, phone, cloud storage and fullscreen.',
  },
  { value: 'max', label: 'Mock MAX', description: 'Mock MAX fixture: share, haptics and closing confirmation.' },
  { value: 'ok', label: 'Mock OK (VK)', description: 'Mock OK fixture: VK bridge with the reduced OK feature set.' },
]

function createHostBridge(mode: PlaygroundHostMode): Bridge | null {
  switch (mode) {
    case 'browser':
      return createMockBridge({ platform: 'browser' })
    case 'telegram':
      return createMockBridge({
        platform: 'telegram',
        themeColors: {
          background: '#ffffff',
          secondaryBackground: '#f4f4f5',
          text: '#1f1f1f',
          hint: '#707579',
          link: '#2563eb',
          button: '#2563eb',
          buttonText: '#ffffff',
        },
      })
    case 'vk':
      return createMockBridge({ platform: 'vk' })
    case 'ok':
      return createMockBridge({ platform: 'vk', host: 'ok' })
    case 'max':
      return createMockBridge({ platform: 'max' })
    case 'auto':
    default:
      return null
  }
}

export const DEFAULT_PRESET_KEY = 'host'
export const DEFAULT_CUSTOM_ACCENT = '#7c3aed'
const FALLBACK_ACCENT = '#2563eb'

function findPreset(key: string): PlaygroundPreset {
  return PLAYGROUND_PRESETS.find((preset) => preset.key === key) ?? PLAYGROUND_PRESETS[0]!
}

function stringAccent(accent: MinisAccent | undefined): string | undefined {
  return typeof accent === 'string' && accent.length > 0 ? accent : undefined
}

type PlaygroundThemeContextValue = {
  scheme: MinisColorScheme
  setScheme: (scheme: MinisColorScheme) => void
  presetKey: string
  preset: PlaygroundPreset
  selectPreset: (key: string) => void
  customAccent: string
  selectCustomAccent: (accent: string) => void
  resetCustomAccent: () => void
  effectiveAccent: MinisAccent | undefined
  accentValue: string
  hostMode: PlaygroundHostMode
  selectHost: (mode: PlaygroundHostMode) => void
}

const PlaygroundThemeContext = createContext<PlaygroundThemeContextValue | null>(null)

export function usePlaygroundTheme(): PlaygroundThemeContextValue {
  const value = useContext(PlaygroundThemeContext)
  if (!value) throw new Error('usePlaygroundTheme must be used inside PlaygroundThemeProvider')
  return value
}

export function PlaygroundThemeProvider({ children }: { children: ReactNode }) {
  const [scheme, setScheme] = useState<MinisColorScheme>('auto')
  const [presetKey, setPresetKey] = useState(DEFAULT_PRESET_KEY)
  const [customAccent, setCustomAccent] = useState('')
  const [hostMode, setHostMode] = useState<PlaygroundHostMode>('auto')
  const [bridge, setBridge] = useState<Bridge | null>(null)

  const preset = findPreset(presetKey)
  const effectiveAccent = customAccent.length > 0 ? customAccent : preset.accent
  const accentValue =
    customAccent || stringAccent(preset.accent) || (presetKey === 'custom' ? DEFAULT_CUSTOM_ACCENT : FALLBACK_ACCENT)

  const value = useMemo<PlaygroundThemeContextValue>(
    () => ({
      scheme,
      setScheme,
      presetKey,
      preset,
      selectPreset: (key: string) => {
        if (key === 'custom') {
          setPresetKey('custom')
          setCustomAccent((current) => current || DEFAULT_CUSTOM_ACCENT)
          return
        }
        setCustomAccent('')
        setPresetKey(key)
      },
      customAccent,
      selectCustomAccent: (accent: string) => {
        setPresetKey('custom')
        setCustomAccent(accent)
      },
      resetCustomAccent: () => {
        setCustomAccent('')
        setPresetKey((current) => (current === 'custom' ? DEFAULT_PRESET_KEY : current))
      },
      effectiveAccent,
      accentValue,
      hostMode,
      selectHost: (mode: PlaygroundHostMode) => {
        setHostMode(mode)
        setBridge(createHostBridge(mode))
      },
    }),
    [scheme, presetKey, preset, customAccent, effectiveAccent, accentValue, hostMode],
  )

  useEffect(
    () => () => {
      bridge?.dispose()
    },
    [bridge],
  )

  return (
    <PlaygroundThemeContext value={value}>
      <MinisProvider
        key={hostMode}
        colorScheme={scheme}
        accent={effectiveAccent}
        theme={preset.theme}
        syncDocumentTheme
        unibridge={{ bridge: bridge ?? undefined, controls: { eagerFallback: true } }}
        className="min-h-dvh"
      >
        {children}
      </MinisProvider>
    </PlaygroundThemeContext>
  )
}
