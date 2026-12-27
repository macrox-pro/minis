import type { ComponentProps, ReactNode } from 'react'
import { useId } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import { Subheadline } from './subheadline'
import { Surface, surfaceVariants } from './surface'

const sectionVariants = tv({
  base: surfaceVariants({ className: 'flex flex-col gap-space-2 border-0 p-space-4' }),
})

const sectionRecipe = defineVariants({
  slots: {
    header: 'text-section-header',
  },
})

const sectionSlotVariants = tv(sectionRecipe)

function isTextSlot(node: ReactNode): node is string | number {
  return typeof node === 'string' || typeof node === 'number'
}

/**
 * A padded surface block with optional `header` and `footer` slots.
 * Text `header` renders as a level-two subheadline above the children.
 */
type SectionProps = ComponentProps<'section'> & {
  header?: ReactNode
  footer?: ReactNode
}

function Section({ header, footer, className, children, ...props }: SectionProps) {
  const headerId = useId()
  const slots = sectionSlotVariants()
  return (
    <Surface
      Component="section"
      data-slot="section"
      aria-labelledby={header != null ? headerId : undefined}
      className={sectionVariants({ className })}
      {...props}
    >
      {header != null ? (
        <div data-slot="section-header" id={headerId}>
          {isTextSlot(header) ? (
            <Subheadline Component="h2" weight="2" className={slots.header()}>
              {header}
            </Subheadline>
          ) : (
            header
          )}
        </div>
      ) : null}
      {children}
      {footer != null ? <div data-slot="section-footer">{footer}</div> : null}
    </Surface>
  )
}

export { Section, sectionVariants }
export type { SectionProps }
