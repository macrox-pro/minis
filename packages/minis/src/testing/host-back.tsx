import type { Bridge } from '@unibridge/core'
import { createMockBridge } from '@unibridge/core/mock'
import { ControlSlot, UnibridgeProvider, useBackButton } from '@unibridge/react'
import { act, render } from '@testing-library/react'
import { useEffect } from 'react'
import type { ReactNode } from 'react'

import { HostBackButtonContext } from '../primitives/host-bridge'
import type { HostBackButtonBindingProps } from '../primitives/host-bridge'

export interface HostBackCounts {
  acquisitions: number
  releases: number
}

/**
 * Test harness for root overlays: a real UnibridgeProvider with fallback controls,
 * a counting binder over the pure host-back context, and a clickable fallback slot.
 */
export function renderWithHostBack(ui: ReactNode, bridge: Bridge = createMockBridge({ platform: 'browser' })) {
  const counts: HostBackCounts = { acquisitions: 0, releases: 0 }

  function CountingBinder({ handler, enabled }: HostBackButtonBindingProps) {
    useBackButton(handler, enabled)
    useEffect(() => {
      if (!enabled) return
      counts.acquisitions += 1
      return () => {
        counts.releases += 1
      }
    }, [enabled])
    return null
  }

  const view = render(
    <UnibridgeProvider bridge={bridge} controls={{ eagerFallback: true }}>
      <HostBackButtonContext value={CountingBinder}>
        {ui}
        <ControlSlot
          name="backButton"
          render={(state) => (
            <button type="button" data-testid="host-back" onClick={state.press}>
              Host back
            </button>
          )}
        />
      </HostBackButtonContext>
    </UnibridgeProvider>,
  )

  return {
    view,
    bridge,
    counts,
    connect: async () => {
      await act(async () => {
        await bridge.connect()
      })
    },
  }
}
