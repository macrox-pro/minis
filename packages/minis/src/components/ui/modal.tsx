import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const modalVariants = tv({
  base: 'rounded-surface',
})

type ModalProps = ComponentProps<'div'>

function Modal({ className, ...props }: ModalProps) {
  return <div data-slot="modal" className={modalVariants({ className })} {...props} />
}

export { Modal, modalVariants }
export type { ModalProps }
