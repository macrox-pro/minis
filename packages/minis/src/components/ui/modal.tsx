import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { DialogSurface } from './dialog'

const modalVariants = tv({
  base: 'flex flex-col gap-(--minis-space-2) rounded-surface border border-border bg-surface p-(--minis-space-5) text-(length:--minis-font-size-text) leading-(--minis-line-height-text) shadow-(--minis-shadow-overlay) outline-none',
})

/** A centered modal dialog with an `overlay` elevation. */
type ModalProps = Omit<ComponentProps<'div'>, 'title'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title?: ReactNode
}

/** The centered dialog of the Overlays group; Escape closes exactly once. */
function Modal({ className, ...props }: ModalProps) {
  return <DialogSurface placement="center" slot="modal" surfaceClassName={modalVariants({ className })} {...props} />
}

export { Modal, modalVariants }
export type { ModalProps }
