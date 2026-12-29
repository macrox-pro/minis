import {
  BridgeContext,
  ControlsContext,
  UnibridgeProvider,
  useBackButton,
  useColorScheme,
  useThemeColors,
} from '@unibridge/react'
import type { UnibridgeProviderProps } from '@unibridge/react'
import { useContext, useMemo } from 'react'

import { HostBackButtonContext } from '../primitives/host-bridge'
import type { HostBackButtonBindingProps } from '../primitives/host-bridge'
import { MinisHostThemeContext, MinisProvider as MinisCoreProvider } from '../primitives/minis-provider'
import type { MinisProviderProps as MinisCoreProviderProps } from '../primitives/minis-provider'

export interface MinisProviderProps extends MinisCoreProviderProps {
  /**
   * Options forwarded to `<UnibridgeProvider>` when this provider mounts its own bridge.
   * Ignored when nested inside an existing `<UnibridgeProvider>`.
   */
  unibridge?: Omit<UnibridgeProviderProps, 'children'>
}

function bridgeWithCssVars(unibridge: MinisProviderProps['unibridge']): Omit<UnibridgeProviderProps, 'children'> {
  return {
    ...unibridge,
    safeArea: { cssVars: true, ...unibridge?.safeArea },
    theme: { cssVars: true, ...unibridge?.theme },
  }
}

function UnibridgeBackBinding({ handler, enabled }: HostBackButtonBindingProps) {
  useBackButton(handler, enabled)
  return null
}

/** Guards `useBackButton` behind the nearest controls context. */
function UnibridgeHostBackBinding({ handler, enabled }: HostBackButtonBindingProps) {
  const controls = useContext(ControlsContext)
  if (controls == null) return null
  return <UnibridgeBackBinding handler={handler} enabled={enabled} />
}

type MinisBridgeProviderProps = Omit<MinisProviderProps, 'unibridge'>

function MinisBridgeProvider({
  colorScheme = 'auto',
  accent,
  theme,
  syncDocumentTheme,
  className,
  children,
}: MinisBridgeProviderProps) {
  const hostScheme = useColorScheme()
  const hostColors = useThemeColors()
  const hostTheme = useMemo(() => ({ colorScheme: hostScheme, colors: hostColors }), [hostScheme, hostColors])

  return (
    <MinisHostThemeContext value={hostTheme}>
      <HostBackButtonContext value={UnibridgeHostBackBinding}>
        <MinisCoreProvider
          colorScheme={colorScheme}
          accent={accent}
          theme={theme}
          syncDocumentTheme={syncDocumentTheme}
          className={className}
        >
          {children}
        </MinisCoreProvider>
      </HostBackButtonContext>
    </MinisHostThemeContext>
  )
}

/**
 * Unibridge-aware Minis provider for `@macrox-pro/minis/unibridge`.
 * Automatically mounts `<UnibridgeProvider>` (with safe-area and theme CSS variables enabled)
 * when no ancestor `<UnibridgeProvider>` is present, nests under an existing bridge, forwards
 * `unibridge` options, host scheme/colors, and supplies the host Back binder.
 */
export function MinisProvider({ unibridge, ...props }: MinisProviderProps) {
  const existingBridge = useContext(BridgeContext)
  if (existingBridge) return <MinisBridgeProvider {...props} />

  return (
    <UnibridgeProvider {...bridgeWithCssVars(unibridge)}>
      <MinisBridgeProvider {...props} />
    </UnibridgeProvider>
  )
}
