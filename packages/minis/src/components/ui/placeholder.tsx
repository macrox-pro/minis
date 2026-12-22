import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import { Text } from './text'
import { Title } from './title'

const placeholderVariants = tv({
  base: 'flex flex-col items-center gap-(--minis-space-2) px-(--minis-space-5) py-(--minis-space-5) text-center',
})

/**
 * A pre-catalog placeholder block with header and copy.
 */
type PlaceholderProps = ComponentProps<'div'> & {
  header?: ReactNode
  description?: ReactNode
  action?: ReactNode
}

function Placeholder({ header, description, action, className, children, ...props }: PlaceholderProps) {
  return (
    <div data-slot="placeholder" className={placeholderVariants({ className })} {...props}>
      {children != null ? (
        <div data-slot="placeholder-visual" className="text-muted-foreground">
          {children}
        </div>
      ) : null}
      {header != null || description != null ? (
        <div data-slot="placeholder-copy" className="flex max-w-sm flex-col gap-(--minis-space-2)">
          {header != null ? (
            <div data-slot="placeholder-header" className="text-foreground">
              <Title level="3" weight="2">
                {header}
              </Title>
            </div>
          ) : null}
          {description != null ? (
            <div data-slot="placeholder-description" className="text-muted-foreground">
              <Text>{description}</Text>
            </div>
          ) : null}
        </div>
      ) : null}
      {action != null ? <div data-slot="placeholder-action">{action}</div> : null}
    </div>
  )
}

export { Placeholder, placeholderVariants }
export type { PlaceholderProps }
