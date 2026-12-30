import { Title, tv } from '@macrox-pro/minis'
import { IconLink } from '@tabler/icons-react'
import type { ReactNode } from 'react'

import { content } from '../content'
import { DocsLink } from '../router'

const sectionHeadingVariants = tv({
  slots: {
    row: 'flex min-w-0 items-center gap-space-1',
    heading:
      'min-w-0 scroll-mt-[calc(var(--minis-safe-top,0px)_+_var(--minis-size-control-sm)_+_var(--minis-space-3)_*_2_+_1px_+_var(--minis-space-4))]',
    permalink:
      'inline-flex size-icon-lg shrink-0 items-center justify-center rounded-control text-muted-foreground no-underline hover:bg-secondary hover:text-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-icon-sm',
  },
})

const styles = sectionHeadingVariants()

export function SectionHeading({
  id,
  label,
  children,
  level = '1',
}: {
  id: string
  label: string
  children: ReactNode
  level?: '1' | '2'
}) {
  return (
    <div className={styles.row()} data-section-heading>
      <Title level={level} id={id} data-doc-heading="true" className={styles.heading()}>
        {children}
      </Title>
      <DocsLink to={`#${id}`} aria-label={`${content.ui.linkToHeading} ${label}`} className={styles.permalink()}>
        <IconLink aria-hidden="true" />
      </DocsLink>
    </div>
  )
}
