import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { DialogSurface } from './dialog'

const modalVariants = tv({
  base: 'flex flex-col gap-space-2 rounded-surface border border-border bg-surface p-space-5 text-size-body leading-text shadow-overlay outline-none',
})

/** A centered modal dialog with an `overlay` elevation. */
type ModalProps = Omit<ComponentProps<'div'>, 'title'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Blocks implicit close requests while preserving explicit close controls. */
  dismissible?: boolean
  motion?: { enter?: number; exit?: number }
  title?: ReactNode
}

/** The centered dialog of the Overlays group; Escape closes exactly once. */
function Modal({ className, ...props }: ModalProps) {
  return <DialogSurface placement="center" slot="modal" surfaceClassName={modalVariants({ className })} {...props} />
}

export { Modal, modalVariants }
export type { ModalProps }
