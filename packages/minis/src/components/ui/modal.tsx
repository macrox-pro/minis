import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { OverlaySurface } from './overlay'

const modalVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-md) rounded-surface border border-border bg-surface p-(--minis-padding-control-lg) text-(length:--minis-font-size-text) leading-(--minis-line-height-text) outline-none',
})

type ModalProps = Omit<ComponentProps<'div'>, 'title'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title?: ReactNode
}

function Modal({ className, ...props }: ModalProps) {
  return <OverlaySurface placement="center" slot="modal" surfaceClassName={modalVariants({ className })} {...props} />
}

export { Modal, modalVariants }
export type { ModalProps }
