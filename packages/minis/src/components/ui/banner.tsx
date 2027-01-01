import type { ComponentProps, ReactNode } from 'react'

import { defineVariants, tv } from '../../lib/cn'
import type { VariantProps } from '../../lib/cn'
import { hasContent } from '../../lib/has-content'
import { DEFAULT_LABELS } from '../../lib/labels'
import { CloseIcon } from './icons'
import { IconButton } from './icon-button'

const bannerVariants = tv({
  base: 'relative flex gap-space-3 overflow-hidden rounded-surface p-space-4 text-foreground',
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
    before: 'relative flex min-h-[var(--minis-line-height-title-2)] shrink-0 items-center self-start',
    content: 'relative flex min-w-0 flex-1 flex-col gap-space-2 [overflow-wrap:anywhere]',
    copy: 'flex min-w-0 flex-col gap-space-1',
    close:
      'relative mt-[calc((var(--minis-line-height-title-2)-var(--minis-size-control-sm))/2)] shrink-0 self-start bg-transparent text-muted-foreground',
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
    /** Accessible name for the close button. */
    closeLabel?: string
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
  closeLabel,
  onClose,
  children,
  className,
  ...props
}: BannerProps) {
  const slots = bannerSlotVariants()
  const hasHeader = hasContent(header)
  const hasSubheader = hasContent(subheader)
  const hasDescription = hasContent(description)
  const hasCopy = hasHeader || hasSubheader || hasDescription

  return (
    <div data-slot="banner" className={bannerVariants({ variant, className })} {...props}>
      {background != null ? (
        <div data-slot="banner-background" className={slots.background()}>
          {background}
        </div>
      ) : null}
      {hasContent(before) ? (
        <div data-slot="banner-before" className={slots.before()}>
          {before}
        </div>
      ) : null}
      <div data-slot="banner-content" className={slots.content({ className: hasCopy && 'gap-space-3' })}>
        {hasCopy && (
          <div data-slot="banner-copy" className={slots.copy()}>
            {hasHeader ? <div data-slot="banner-header">{header}</div> : null}
            {hasSubheader ? <div data-slot="banner-subheader">{subheader}</div> : null}
            {hasDescription ? <div data-slot="banner-description">{description}</div> : null}
          </div>
        )}
        {children}
      </div>
      {onClose != null ? (
        <IconButton
          size="sm"
          aria-label={closeLabel ?? DEFAULT_LABELS.close}
          data-slot="banner-close"
          className={slots.close()}
          onClick={onClose}
        >
          <CloseIcon />
        </IconButton>
      ) : null}
    </div>
  )
}

export { Banner, bannerVariants }
export type { BannerProps }
