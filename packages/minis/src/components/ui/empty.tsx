import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'

const emptyVariants = tv({
  base: 'flex flex-col items-center gap-(--minis-gap-control-sm) p-(--minis-padding-control-lg) text-center text-muted-foreground',
})

type EmptyProps = ComponentProps<'div'> & {
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
}

function Empty({ title, description, action, className, children, ...props }: EmptyProps) {
  return (
    <div data-slot="empty" className={emptyVariants({ className })} {...props}>
      {title != null ? (
        <div data-slot="empty-title" className="text-foreground">
          {title}
        </div>
      ) : null}
      {description != null ? <div data-slot="empty-description">{description}</div> : null}
      {children}
      {action != null ? <div data-slot="empty-action">{action}</div> : null}
    </div>
  )
}

export { Empty, emptyVariants }
export type { EmptyProps }
