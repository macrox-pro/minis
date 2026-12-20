import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const modalVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-md) rounded-surface border border-border bg-surface p-(--minis-padding-control-md)',
})

type ModalProps = ComponentProps<'div'>

function Modal({ className, ...props }: ModalProps) {
  return <div data-slot="modal" className={modalVariants({ className })} {...props} />
}

export { Modal, modalVariants }
export type { ModalProps }
