import type { ReactNode } from 'react'

interface CollapseProps {
  id?: string
  slot: string
  open: boolean
  role?: 'region'
  labelledBy?: string
  children: ReactNode
}

/**
 * The shared collapsible panel behind Accordion and Steps. Renders the
 * `minis-motion-accordion` height animation wrapper with the open state on
 * `data-state`, hides the content from assistive tech and pointers while
 * closed through `aria-hidden` and `inert`, and clips overflow so the height
 * animation stays smooth.
 */
function Collapse({ id, slot, open, role, labelledBy, children }: CollapseProps) {
  return (
    <div
      id={id}
      role={role}
      aria-labelledby={labelledBy}
      aria-hidden={!open}
      inert={!open ? true : undefined}
      data-slot={slot}
      data-state={open ? 'open' : 'closed'}
      className="minis-motion-accordion"
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}

export { Collapse }
export type { CollapseProps }
