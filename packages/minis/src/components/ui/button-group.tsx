import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const buttonGroupVariants = tv({
  base: 'inline-flex items-center gap-(--minis-gap-control-sm)',
})

type ButtonGroupProps = ComponentProps<'div'>

function ButtonGroup({ className, ...props }: ButtonGroupProps) {
  return <div role="group" data-slot="button-group" className={buttonGroupVariants({ className })} {...props} />
}

export { ButtonGroup, buttonGroupVariants }
export type { ButtonGroupProps }
