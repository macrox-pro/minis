import { FloatingPortal } from '@floating-ui/react'
import type { FloatingPortalProps } from '@floating-ui/react'
import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

export const PortalContext = createContext<HTMLElement | null>(null)

/**
 * Returns the active Minis portal root container created by `<MinisProvider>`,
 * or `null` during SSR / outside `<MinisProvider>`.
 */
export function usePortalContainer(): HTMLElement | null {
  return useContext(PortalContext)
}

export interface MinisPortalProps {
  /** Explicit DOM target. Defaults to the `<MinisProvider>` portal root, then `document.body`. */
  container?: HTMLElement | null
  children?: ReactNode
}

/**
 * Renders children into the scoped `<MinisProvider>` portal container via React `createPortal`,
 * preserving theme/accent CSS variables and React context while escaping overflow clipping.
 */
export function MinisPortal({ container, children }: MinisPortalProps) {
  const contextContainer = usePortalContainer()
  const target = container ?? contextContainer ?? (typeof document !== 'undefined' ? document.body : null)

  if (!target) return null
  return createPortal(children, target)
}

export interface MinisFloatingPortalProps extends Omit<FloatingPortalProps, 'root'> {
  /** Override Floating UI portal root. Defaults to the `<MinisProvider>` portal container. */
  root?: FloatingPortalProps['root']
}

/**
 * Floating UI `<FloatingPortal>` pre-bound to `<MinisProvider>`'s themed portal container.
 */
export function MinisFloatingPortal({ root, children, ...props }: MinisFloatingPortalProps) {
  const contextContainer = usePortalContainer()
  const resolvedRoot = root !== undefined ? root : (contextContainer ?? undefined)

  return (
    <FloatingPortal root={resolvedRoot} {...props}>
      {children}
    </FloatingPortal>
  )
}
