import { createElement } from 'react'
import type { ReactNode } from 'react'

import { useHostBackButtonBinder } from '../primitives/host-bridge'

/**
 * Acquires the host LIFO back button while `enabled` through the optional binder
 * context supplied by `@macrox-pro/minis/unibridge`. Without an integration the
 * root returns `null`, so standalone overlays and router bridges are no-ops.
 */
function useHostBackButton(handler: () => void, enabled: boolean): ReactNode {
  const binder = useHostBackButtonBinder()
  if (binder == null) return null
  return createElement(binder, { handler, enabled })
}

export { useHostBackButton }
