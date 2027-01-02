/** Shared defaults for intentional JavaScript timing behavior. */
const DEFAULT_TIMING = {
  snackbar: { duration: 4000 },
  typeahead: { options: 500, treeView: 500, dropdown: 750 },
  timePicker: { scrollEndDelay: 150 },
  selection: { duration: 220, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
  calendarStrip: { duration: 360, easing: 'ease-in-out' },
} as const

type MotionOverrides = { enter?: number; exit?: number; restack?: number }

function validTimingMs(value: number | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function normalizeTimingMs(value: number | undefined, fallback: number): number {
  return validTimingMs(value) ? value : fallback
}

function motionStyle(
  motion: MotionOverrides | undefined,
  properties: Partial<Record<keyof MotionOverrides, `--minis-${string}-duration`>>,
): Record<string, string> {
  const style: Record<string, string> = {}
  for (const field of ['enter', 'exit', 'restack'] as const) {
    const property = properties[field]
    const value = motion?.[field]
    if (property && validTimingMs(value)) style[property] = `${value}ms`
  }
  return style
}

export { DEFAULT_TIMING, motionStyle, normalizeTimingMs, validTimingMs }
export type { MotionOverrides }
