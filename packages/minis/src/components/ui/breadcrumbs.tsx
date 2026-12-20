import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const breadcrumbsVariants = tv({
  base: 'flex flex-wrap items-center gap-(--minis-gap-control-sm) text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1)',
})

type BreadcrumbsProps = ComponentProps<'nav'>

function Breadcrumbs({ className, ...props }: BreadcrumbsProps) {
  return <nav data-slot="breadcrumbs" className={breadcrumbsVariants({ className })} {...props} />
}

export { Breadcrumbs, breadcrumbsVariants }
export type { BreadcrumbsProps }
