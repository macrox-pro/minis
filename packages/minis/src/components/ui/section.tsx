import type { ComponentProps, ReactNode } from 'react'
import { useId } from 'react'

import { tv } from '../../lib/cn'

const sectionVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-sm) rounded-surface bg-surface p-(--minis-padding-control-md)',
})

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
        <h2
          data-slot="section-title"
          id={titleId}
          className="m-0 text-(length:--minis-font-size-subheadline-1) leading-(--minis-line-height-subheadline-1) font-(weight:--minis-font-weight-2) text-section-header"
        >
          {title}
        </h2>
      ) : null}
      {children}
    </section>
  )
}

export { Section, sectionVariants }
export type { SectionProps }
