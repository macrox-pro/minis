import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const codeVariants = tv({
  base: 'rounded-control bg-secondary px-(--minis-space-1) text-(length:--minis-font-size-subheadline-2) leading-(--minis-line-height-subheadline-2) font-(weight:--minis-font-weight-3)',
})

/**
 * An inline code role with a secondary fill.
 */
type CodeProps = ComponentProps<'code'>

function Code({ className, ...props }: CodeProps) {
  return <code data-slot="code" className={codeVariants({ className })} {...props} />
}

export { Code, codeVariants }
export type { CodeProps }
