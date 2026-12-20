import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const tabsVariants = tv({
  base: 'flex gap-(--minis-gap-control-sm) border-b border-border [&_[aria-selected=true]]:border-b-2 [&_[aria-selected=true]]:border-primary [&_[aria-selected=true]]:text-foreground [&_button]:border-b-2 [&_button]:border-transparent [&_button]:px-(--minis-padding-control-sm) [&_button]:py-2',
})

type TabsProps = ComponentProps<'div'>

function Tabs({ className, ...props }: TabsProps) {
  return <div data-slot="tabs" className={tabsVariants({ className })} {...props} />
}

export { Tabs, tabsVariants }
export type { TabsProps }
