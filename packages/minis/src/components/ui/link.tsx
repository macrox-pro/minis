import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const linkVariants = tv({
  base: 'text-link underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring',
})

type LinkProps = ComponentProps<'a'>

function Link({ className, ...props }: LinkProps) {
  return <a data-slot="link" className={linkVariants({ className })} {...props} />
}

export { Link, linkVariants }
export type { LinkProps }
