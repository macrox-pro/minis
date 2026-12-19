import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const listVariants = tv({
  base: '',
})

type ListProps = ComponentProps<'ul'>

function List({ className, ...props }: ListProps) {
  return <ul data-slot="list" className={listVariants({ className })} {...props} />
}

export { List, listVariants }
export type { ListProps }
