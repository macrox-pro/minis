import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'

/** Optional per-surface motion durations in milliseconds; `0` disables a motion. */
type SnackbarMotionOptions = {
  enter?: number
  exit?: number
  restack?: number
}

/** Options for a provider-owned Snackbar added through `useSnackbar`. */
type SnackbarOptions = {
  content: ReactNode
  before?: ReactNode
  action?: ReactNode
  duration?: number
  closeLabel?: string
  motion?: SnackbarMotionOptions
}

type SnackbarController = {
  add: (options: SnackbarOptions) => string
  dismiss: (id: string) => void
  clear: () => void
}

const SnackbarContext = createContext<SnackbarController | null>(null)

/**
 * Returns the add, dismiss and clear controls of the nearest `SnackbarProvider`.
 * Throws outside a provider.
 */
function useSnackbar(): SnackbarController {
  const controller = useContext(SnackbarContext)
  if (!controller) throw new Error('useSnackbar must be used within a SnackbarProvider')
  return controller
}

export { SnackbarContext, useSnackbar }
export type { SnackbarOptions }
