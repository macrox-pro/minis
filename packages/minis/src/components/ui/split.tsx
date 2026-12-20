import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'

const splitRecipe = defineVariants({
  slots: {
    base: 'flex w-full flex-col md:flex-row',
    menu: 'w-full shrink-0 border-b border-border bg-background md:w-56 md:border-r md:border-b-0',
    content: 'min-w-0 flex-1 bg-background',
  },
})

const splitVariants = tv(splitRecipe)

type SplitProps = Omit<ComponentProps<'div'>, 'content'> & {
  menu?: ReactNode
  content?: ReactNode
}

function Split({ menu, content, className, children, ...props }: SplitProps) {
  const slots = splitVariants()
  return (
    <div data-slot="split" className={slots.base({ className })} {...props}>
      {menu != null ? (
        <div data-slot="split-menu" className={slots.menu()}>
          {menu}
        </div>
      ) : null}
      {content != null ? (
        <div data-slot="split-content" className={slots.content()}>
          {content}
        </div>
      ) : null}
      {menu == null && content == null ? children : null}
    </div>
  )
}

export { Split, splitVariants }
export type { SplitProps }
