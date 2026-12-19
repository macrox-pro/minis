import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const tabsVariants = tv({
  base: '',
})

type TabsProps = ComponentProps<'div'>

function Tabs({ className, ...props }: TabsProps) {
  return <div data-slot="tabs" className={tabsVariants({ className })} {...props} />
}

export { Tabs, tabsVariants }
export type { TabsProps }
