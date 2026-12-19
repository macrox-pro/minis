import type { ComponentProps } from 'react'

import { tv } from '../../lib/cn'

const accordionVariants = tv({
  base: '',
})

type AccordionProps = ComponentProps<'div'>

function Accordion({ className, ...props }: AccordionProps) {
  return <div data-slot="accordion" className={accordionVariants({ className })} {...props} />
}

export { Accordion, accordionVariants }
export type { AccordionProps }
