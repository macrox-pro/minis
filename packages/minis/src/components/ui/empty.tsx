import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { Caption } from './caption'
import { Subheadline } from './subheadline'

const emptyVariants = tv({
  base: 'flex flex-col items-center gap-(--minis-space-2) p-(--minis-space-5) text-center text-muted-foreground',
})

/**
 * An empty-state block with icon, header, copy, and action slots.
 */
type EmptyProps = ComponentProps<'div'> & {
  before?: ReactNode
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
}

function Empty({ before, title, description, action, className, children, ...props }: EmptyProps) {
  return (
    <div data-slot="empty" className={emptyVariants({ className })} {...props}>
      {before != null ? (
        <div data-slot="empty-before" className="text-muted-foreground [&_svg]:size-icon-lg">
          {before}
        </div>
      ) : null}
      {title != null ? (
        <div data-slot="empty-title" className="text-foreground">
          <Subheadline weight="2">{title}</Subheadline>
        </div>
      ) : null}
      {description != null ? (
        <div data-slot="empty-description">
          <Caption>{description}</Caption>
        </div>
      ) : null}
      {children}
      {action != null ? <div data-slot="empty-action">{action}</div> : null}
    </div>
  )
}

export { Empty, emptyVariants }
export type { EmptyProps }
