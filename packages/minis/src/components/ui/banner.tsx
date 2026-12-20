import type { ComponentProps, ReactNode } from 'react'

import { tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'

const bannerVariants = tv({
  base: 'relative flex gap-(--minis-gap-control-md) overflow-hidden rounded-surface p-(--minis-padding-control-md) text-foreground',
  variants: {
    variant: {
      promo: 'bg-secondary',
      content: 'bg-surface',
    },
  },
  defaultVariants: { variant: 'content' },
})

type BannerProps = ComponentProps<'div'> &
  VariantProps<typeof bannerVariants> & {
    before?: ReactNode
    header?: ReactNode
    subheader?: ReactNode
    description?: ReactNode
    background?: ReactNode
    onClose?: () => void
  }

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
  return (
    <div data-slot="banner" className={bannerVariants({ variant, className })} {...props}>
      {background != null ? (
        <div data-slot="banner-background" className="absolute inset-0">
          {background}
        </div>
      ) : null}
      {before != null ? (
        <div data-slot="banner-before" className="relative shrink-0">
          {before}
        </div>
      ) : null}
      <div data-slot="banner-content" className="relative flex min-w-0 flex-1 flex-col gap-(--minis-gap-control-sm)">
        {header != null ? <div data-slot="banner-header">{header}</div> : null}
        {subheader != null ? <div data-slot="banner-subheader">{subheader}</div> : null}
        {description != null ? <div data-slot="banner-description">{description}</div> : null}
        {children}
      </div>
      {onClose != null ? (
        <button
          type="button"
          data-slot="banner-close"
          aria-label="Close"
          className="relative shrink-0 rounded-control px-(--minis-padding-control-sm) focus-visible:ring-2 focus-visible:ring-ring"
          onClick={onClose}
        >
          Close
        </button>
      ) : null}
    </div>
  )
}

export { Banner, bannerVariants }
export type { BannerProps }
