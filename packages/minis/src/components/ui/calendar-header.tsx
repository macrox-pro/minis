import { cn } from '../../lib/cn'
import { DEFAULT_LABELS } from '../../lib/labels'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'
import { IconButton } from './icon-button'
import { Subheadline } from './subheadline'

interface CalendarHeaderProps {
  /** Prefix for the `data-slot` names (`calendar`, `calendar-range`). */
  slotPrefix: string
  /** Id of the title element, referenced by the grid's `aria-labelledby`. */
  titleId: string
  /** The formatted month-year title. */
  title: string
  /** Disables the month navigation buttons. */
  disabled?: boolean
  /** Accessible name of the previous-month navigation button. */
  previousMonthLabel?: string
  /** Accessible name of the next-month navigation button. */
  nextMonthLabel?: string
  /** Owner recipe `header` slot classes merged over the shared layout. */
  headerClassName?: string
  /** Owner recipe `title` slot classes merged over the shared title classes. */
  titleClassName?: string
  onPrevious: () => void
  onNext: () => void
}

/**
 * The month navigation header shared by `Calendar` and `CalendarRange`:
 * previous/next `IconButton`s around the month title rendered through
 * `Subheadline` and announced through `aria-live`. The owners pass their
 * public recipe `header`/`title` slot classes so the shared markup stays
 * styled from their published recipes. Internal to the library.
 */
function CalendarHeader({
  slotPrefix,
  titleId,
  title,
  disabled = false,
  previousMonthLabel = DEFAULT_LABELS.previousMonth,
  nextMonthLabel = DEFAULT_LABELS.nextMonth,
  headerClassName,
  titleClassName,
  onPrevious,
  onNext,
}: CalendarHeaderProps) {
  return (
    <div
      data-slot={`${slotPrefix}-header`}
      className={cn('flex w-full items-center justify-between gap-space-2', headerClassName)}
    >
      <IconButton aria-label={previousMonthLabel} disabled={disabled} onClick={onPrevious}>
        <ChevronLeftIcon />
      </IconButton>
      <div
        data-slot={`${slotPrefix}-title`}
        id={titleId}
        aria-live="polite"
        className={cn('text-center text-foreground', titleClassName)}
      >
        <Subheadline Component="span" level="2" weight="2">
          {title}
        </Subheadline>
      </div>
      <IconButton aria-label={nextMonthLabel} disabled={disabled} onClick={onNext}>
        <ChevronRightIcon />
      </IconButton>
    </div>
  )
}

export { CalendarHeader }
export type { CalendarHeaderProps }
