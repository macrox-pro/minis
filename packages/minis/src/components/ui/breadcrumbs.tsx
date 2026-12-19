import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const breadcrumbsVariants = tv({
  base: '',
})

type BreadcrumbsProps = ComponentProps<'nav'>

function Breadcrumbs({ className, ...props }: BreadcrumbsProps) {
  return <nav data-slot="breadcrumbs" className={breadcrumbsVariants({ className })} {...props} />
}

export { Breadcrumbs, breadcrumbsVariants }
export type { BreadcrumbsProps }
