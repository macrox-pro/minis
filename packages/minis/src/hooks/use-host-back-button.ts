import { ControlsContext, useBackButton } from '@unibridge/react'
import { createElement, useContext } from 'react'
import type { ReactNode } from 'react'

type HostBackButtonBindingProps = {
  handler: () => void
  enabled: boolean
}

/** Rendered only when a controls context exists, so `useBackButton` stays safe. */
function HostBackButtonBinding({ handler, enabled }: HostBackButtonBindingProps) {
  useBackButton(handler, enabled)
  return null
}

/**
 * Acquires the host LIFO back button through `@unibridge/react` while `enabled`
 * when a controls context is present. Without the provider it is a no-op and
 * returns `null`, so bare renders and tests never throw.
 */
function useHostBackButton(handler: () => void, enabled: boolean): ReactNode {
  const controls = useContext(ControlsContext)
  if (controls == null) return null
  return createElement(HostBackButtonBinding, { handler, enabled })
}

export { useHostBackButton }
