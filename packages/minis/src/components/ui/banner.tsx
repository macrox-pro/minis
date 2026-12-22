import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { CloseIcon } from './icons'
import { IconButton } from './icon-button'

const bannerVariants = tv({
  base: 'relative flex gap-(--minis-space-2) overflow-hidden rounded-surface p-(--minis-space-4) text-foreground',
  variants: {
    variant: {
      promo: 'bg-secondary',
      content: 'bg-surface',
    },
  },
  defaultVariants: { variant: 'content' },
})

const bannerRecipe = defineVariants({
  slots: {
    background: 'absolute inset-0',
    before: 'relative shrink-0',
    content: 'relative flex min-w-0 flex-1 flex-col gap-(--minis-space-2)',
    close: 'relative shrink-0 self-start bg-transparent text-muted-foreground',
  },
})

const bannerSlotVariants = tv(bannerRecipe)

/** A promotional or informational strip with slots and an optional close control. */
type BannerProps = ComponentProps<'div'> &
  VariantProps<typeof bannerVariants> & {
    before?: ReactNode
    header?: ReactNode
    subheader?: ReactNode
    description?: ReactNode
    background?: ReactNode
    /** Renders an icon button named Close that calls this handler. */
    onClose?: () => void
  }

/** A strip with slots and an optional close control; the close control is an icon button named Close. */
function Banner({
  variant,
  before,
  header,
  subheader,
  description,
  background,
  onClose,
  children,
  className,
  ...props
}: BannerProps) {
  const slots = bannerSlotVariants()

  return (
    <div data-slot="banner" className={bannerVariants({ variant, className })} {...props}>
      {background != null ? (
        <div data-slot="banner-background" className={slots.background()}>
          {background}
        </div>
      ) : null}
      {before != null ? (
        <div data-slot="banner-before" className={slots.before()}>
          {before}
        </div>
      ) : null}
      <div data-slot="banner-content" className={slots.content()}>
        {header != null ? <div data-slot="banner-header">{header}</div> : null}
        {subheader != null ? <div data-slot="banner-subheader">{subheader}</div> : null}
        {description != null ? <div data-slot="banner-description">{description}</div> : null}
        {children}
      </div>
      {onClose != null ? (
        <IconButton size="sm" aria-label="Close" data-slot="banner-close" className={slots.close()} onClick={onClose}>
          <CloseIcon />
        </IconButton>
      ) : null}
    </div>
  )
}

export { Banner, bannerVariants }
export type { BannerProps }
