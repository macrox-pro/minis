import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const listVariants = tv({
  base: 'm-0 flex list-none flex-col gap-(--minis-space-2) p-0',
})

/**
 * A vertical list of caller-owned rows; the caller composes Cells inside list items.
 */
type ListProps = ComponentProps<'ul'>

function List({ className, ...props }: ListProps) {
  return <ul data-slot="list" className={listVariants({ className })} {...props} />
}

export { List, listVariants }
export type { ListProps }
