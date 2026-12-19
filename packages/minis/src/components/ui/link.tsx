import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const linkVariants = tv({
  base: '',
})

type LinkProps = ComponentProps<'a'>

function Link({ className, ...props }: LinkProps) {
  return <a data-slot="link" className={linkVariants({ className })} {...props} />
}

export { Link, linkVariants }
export type { LinkProps }
