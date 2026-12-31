/**
 * Opaque sRGB color conversion helpers for ColorPicker. Pure functions only:
 * no DOM reads, CSS parsing or alpha/wide-gamut handling.
 */

type RgbColor = {
  r: number
  g: number
  b: number
}

const DEFAULT_HEX_COLOR = '#000000'

const HEX_INPUT_PATTERN = /^#?([0-9a-f]{6})$/i
const EXTERNAL_HEX_PATTERN = /^#[0-9a-f]{6}$/i

function clampChannel(channel: number): number {
  if (!Number.isFinite(channel)) return 0
  return Math.min(255, Math.max(0, Math.round(channel)))
}

function channelHex(channel: number): string {
  return clampChannel(channel).toString(16).padStart(2, '0')
}

function parseHexColor(value: string): RgbColor | null {
  const match = HEX_INPUT_PATTERN.exec(value)
  if (match == null) return null
  const digits = match[1]!
  return {
    r: Number.parseInt(digits.slice(0, 2), 16),
    g: Number.parseInt(digits.slice(2, 4), 16),
    b: Number.parseInt(digits.slice(4, 6), 16),
  }
}

function formatHexColor(color: RgbColor): string {
  return `#${channelHex(color.r)}${channelHex(color.g)}${channelHex(color.b)}`.toUpperCase()
}

/**
 * Validate an external controlled/default value: only `#RRGGBB` (any case) is
 * accepted and normalized to canonical uppercase. Malformed input returns null
 * so the caller can fall back to black without firing a callback.
 */
function normalizeExternalHex(value: string | undefined): string | null {
  if (typeof value !== 'string' || !EXTERNAL_HEX_PATTERN.test(value)) return null
  return value.toUpperCase()
}

export { DEFAULT_HEX_COLOR, formatHexColor, normalizeExternalHex, parseHexColor }
export type { RgbColor }
