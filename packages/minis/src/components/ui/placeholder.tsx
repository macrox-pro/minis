import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'

const placeholderVariants = tv({
  base: 'flex flex-col items-center gap-(--minis-gap-control-md) px-(--minis-padding-control-lg) py-(--minis-padding-control-lg) text-center',
})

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
        <div data-slot="placeholder-copy" className="flex max-w-sm flex-col gap-(--minis-gap-control-sm)">
          {header != null ? (
            <div
              data-slot="placeholder-header"
              className="text-(length:--minis-font-size-title-3) leading-(--minis-line-height-title-3) font-(weight:--minis-font-weight-2) text-foreground"
            >
              {header}
            </div>
          ) : null}
          {description != null ? (
            <div
              data-slot="placeholder-description"
              className="text-(length:--minis-font-size-text) leading-(--minis-line-height-text) text-muted-foreground"
            >
              {description}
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
