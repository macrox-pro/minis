import { createContext, useContext } from 'react'
import type { ComponentType } from 'react'

export interface HostBackButtonBindingProps {
  handler: () => void
  enabled: boolean
}

/**
 * Host-backed implementation rendered by `useHostBackButton`. The root package
 * provides no binder, so standalone overlays and router bridges are safe no-ops.
 */
export type HostBackButtonBinder = ComponentType<HostBackButtonBindingProps>

export const HostBackButtonContext = createContext<HostBackButtonBinder | null>(null)

export function useHostBackButtonBinder(): HostBackButtonBinder | null {
  return useContext(HostBackButtonContext)
}
