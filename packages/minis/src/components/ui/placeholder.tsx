import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { Text } from './text'
import { Title } from './title'

const placeholderVariants = tv({
  base: 'flex flex-col items-center gap-(--minis-space-2) px-(--minis-space-5) py-(--minis-space-5) text-center',
})

const placeholderRecipe = defineVariants({
  slots: {
    visual: 'text-muted-foreground',
    copy: 'flex max-w-sm flex-col gap-(--minis-space-2)',
    header: 'text-foreground',
    description: 'text-muted-foreground',
  },
})

const placeholderSlotVariants = tv(placeholderRecipe)

/**
 * A pre-catalog placeholder block with header and copy.
 */
type PlaceholderProps = ComponentProps<'div'> & {
  header?: ReactNode
  description?: ReactNode
  action?: ReactNode
}

function Placeholder({ header, description, action, className, children, ...props }: PlaceholderProps) {
  const slots = placeholderSlotVariants()

  return (
    <div data-slot="placeholder" className={placeholderVariants({ className })} {...props}>
      {children != null ? (
        <div data-slot="placeholder-visual" className={slots.visual()}>
          {children}
        </div>
      ) : null}
      {header != null || description != null ? (
        <div data-slot="placeholder-copy" className={slots.copy()}>
          {header != null ? (
            <div data-slot="placeholder-header" className={slots.header()}>
              <Title level="3" weight="2">
                {header}
              </Title>
            </div>
          ) : null}
          {description != null ? (
            <div data-slot="placeholder-description" className={slots.description()}>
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
