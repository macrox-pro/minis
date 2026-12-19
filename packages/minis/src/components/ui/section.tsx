import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const sectionVariants = tv({
  base: 'rounded-surface',
})

type SectionProps = ComponentProps<'section'>

function Section({ className, ...props }: SectionProps) {
  return <section data-slot="section" className={sectionVariants({ className })} {...props} />
}

export { Section, sectionVariants }
export type { SectionProps }
