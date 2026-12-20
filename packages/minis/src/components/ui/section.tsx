import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const sectionVariants = tv({
  base: 'flex flex-col gap-(--minis-gap-control-sm) rounded-surface bg-surface p-(--minis-padding-control-md)',
})

type SectionProps = ComponentProps<'section'>

function Section({ className, ...props }: SectionProps) {
  return <section data-slot="section" className={sectionVariants({ className })} {...props} />
}

export { Section, sectionVariants }
export type { SectionProps }
