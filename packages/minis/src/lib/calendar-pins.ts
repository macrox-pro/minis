import { dayKey } from './calendar-date'

/**
 * Pin decoration for the calendar family. A pin is a bare local day or a typed
 * one; day identity is the local Y-M-D key (see calendar-date.ts), the last
 * entry for a day wins, and a pin without a type falls back to `default`.
 */
type Pin = Date | { date: Date; type?: string }

/** Index pins by local day key; the last entry for a day wins. */
function buildPinIndex(pins: Pin | readonly Pin[] | undefined | null): Map<string, string> {
  const byDay = new Map<string, string>()
  if (pins) {
    const entries: readonly Pin[] = Array.isArray(pins) ? pins : [pins]
    for (const pin of entries) {
      const { date: day, type = 'default' } = pin instanceof Date ? { date: pin } : pin
      byDay.set(dayKey(day), type)
    }
  }
  return byDay
}

/** A pinned day's custom dot color: the typed color, then `default`, then none. */
function pinColor(pinTypes: Record<string, { color: string }> | undefined, type: string): string | undefined {
  return pinTypes?.[type]?.color ?? pinTypes?.default?.color
}

/** Caller-provided coloring for one day type: the number tint and the indicator fill. */
type DayTypeStyle = { color?: string; background?: string }

/**
 * Inline indicator colors for a typed day: primary-filled states ignore day
 * types entirely, the range middle keeps its band and takes only the text
 * color, and every other day takes both. Returns nothing to apply when the
 * resolution ends without colors.
 */
function dayTypeIndicatorStyle(
  style: DayTypeStyle | undefined,
  filled: boolean,
  middle: boolean,
): { color?: string; backgroundColor?: string } | undefined {
  if (style == null || filled) return undefined
  if (middle) return style.color != null ? { color: style.color } : undefined
  if (style.color == null && style.background == null) return undefined
  return { color: style.color, backgroundColor: style.background }
}

/** The caller-provided highlight colors of a custom-styled `CalendarRange`. */
type RangeHighlight = { rangeColor?: string; rangeBackground?: string; rangeForeground?: string }

/** The range role a highlight resolves for: filled endpoints, middle, or off-range. */
type RangeHighlightRole = 'filled' | 'middle' | 'none'

type RangeHighlightStyles = {
  /** Inline indicator colors, or nothing to keep the recipe classes. */
  indicator?: { color?: string; backgroundColor?: string }
  /** Inline band background, or nothing to keep the `bg-secondary` token. */
  band?: { backgroundColor: string }
}

/**
 * Inline colors for one day of a highlighted `CalendarRange`. Filled states
 * (endpoints, single-day ranges, pending starts) take the range fill and
 * foreground and ignore day types; their band halves (endpoint cells of a
 * completed range) take the band background like the middle does. The middle
 * keeps its band token and resolves the day-number color from the range
 * foreground, then the day type, then nothing (a day-type background never
 * beats the band); every other day keeps the plain day-type colors. Colors
 * apply only when provided, so an empty resolution keeps the default output
 * style-free.
 */
function rangeHighlightStyles(
  role: RangeHighlightRole,
  highlight: RangeHighlight,
  dayTypeStyle: DayTypeStyle | undefined,
): RangeHighlightStyles {
  if (role === 'filled') {
    const { rangeColor, rangeBackground, rangeForeground } = highlight
    if (rangeColor == null && rangeBackground == null && rangeForeground == null) return {}
    return {
      indicator:
        rangeColor == null && rangeForeground == null
          ? undefined
          : { backgroundColor: rangeColor, color: rangeForeground },
      band: rangeBackground != null ? { backgroundColor: rangeBackground } : undefined,
    }
  }
  if (role === 'middle') {
    const color = highlight.rangeForeground ?? dayTypeStyle?.color
    return {
      indicator: color != null ? { color } : undefined,
      band: highlight.rangeBackground != null ? { backgroundColor: highlight.rangeBackground } : undefined,
    }
  }
  return { indicator: dayTypeIndicatorStyle(dayTypeStyle, false, false) }
}

export { buildPinIndex, dayTypeIndicatorStyle, pinColor, rangeHighlightStyles }
export type { DayTypeStyle, Pin, RangeHighlight, RangeHighlightRole, RangeHighlightStyles }
