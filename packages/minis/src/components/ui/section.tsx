import type { ComponentProps, ReactNode } from 'react'
import { useId } from 'react'

import { tv } from '../../lib/cn'
import { Subheadline } from './subheadline'

const sectionVariants = tv({
  base: 'flex flex-col gap-(--minis-space-2) rounded-surface bg-surface p-(--minis-space-4)',
})

/**
 * A padded surface block with an optional title rendered as a level-two subheadline above the children.
 */
type SectionProps = ComponentProps<'section'> & {
  title?: ReactNode
}

function Section({ title, className, children, ...props }: SectionProps) {
  const titleId = useId()
  return (
    <section
      data-slot="section"
      aria-labelledby={title != null ? titleId : undefined}
      className={sectionVariants({ className })}
      {...props}
    >
      {title != null ? (
        <div data-slot="section-title" id={titleId}>
          <Subheadline Component="h2" weight="2" className="text-section-header">
            {title}
          </Subheadline>
        </div>
      ) : null}
      {children}
    </section>
  )
}

export { Section, sectionVariants }
export type { SectionProps }
