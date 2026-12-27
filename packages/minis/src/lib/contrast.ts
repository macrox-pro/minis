/*
 * Contrast math compares against the contrast token defaults from tokens.css:
 * --minis-contrast-light (#ffffff) and --minis-contrast-dark (#09090b). If a
 * host overrides them, the picked side is still applied through the tokens,
 * but the ratio math keeps assuming these default values.
 */
const contrastLightLuminance = 1
const contrastDarkLuminance = relativeLuminance(9 / 255, 9 / 255, 11 / 255)

function linearChannel(channel: number): number {
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
}

/** WCAG relative luminance from linear-light sRGB channels. */
function linearLuminance(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG relative luminance from gamma-encoded sRGB channels. */
function relativeLuminance(r: number, g: number, b: number): number {
  return linearLuminance(linearChannel(r), linearChannel(g), linearChannel(b))
}

/** WCAG contrast ratio between two relative luminances. */
function contrastRatio(a: number, b: number): number {
  const lighter = Math.max(a, b)
  const darker = Math.min(a, b)
  return (lighter + 0.05) / (darker + 0.05)
}

function clampChannel(value: number) {
  return Math.min(1, Math.max(0, value))
}

/** Convert Oklab to linear sRGB using Björn Ottosson's published matrices. */
function oklabLuminance(l: number, a: number, b: number): number {
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b
  const s_ = l - 0.0894841775 * a - 1.291485548 * b
  const lCube = l_ * l_ * l_
  const mCube = m_ * m_ * m_
  const sCube = s_ * s_ * s_
  const red = 4.0767416621 * lCube - 3.3077115913 * mCube + 0.2309699292 * sCube
  const green = -1.2684380046 * lCube + 2.6097574011 * mCube - 0.3413193965 * sCube
  const blue = -0.0041960863 * lCube - 0.7034186147 * mCube + 1.707614701 * sCube
  return linearLuminance(clampChannel(red), clampChannel(green), clampChannel(blue))
}

/** Parse one CSS color component. Treat `none` as 0 and scale percentages by percentScale. */
function colorComponent(token: string, percentScale: number): number | undefined {
  if (token === 'none') return 0
  if (token.endsWith('%')) {
    const percent = Number(token.slice(0, -1))
    return Number.isFinite(percent) ? (percent / 100) * percentScale : undefined
  }
  const value = Number.parseFloat(token)
  return Number.isFinite(value) ? value : undefined
}

// RGB numbers use 0..255, alpha uses 0..1. Both accept percentages.
function unitValue(token: string, max: number): number | undefined {
  if (token === 'none' || token.endsWith('%')) return colorComponent(token, 1)
  const value = Number(token)
  return Number.isFinite(value) ? value / max : undefined
}

function hslLuminance(h: string, s: string, l: string) {
  const hue = Number.parseFloat(h) / 360
  const saturation = Number.parseFloat(s) / 100
  const lightness = Number.parseFloat(l) / 100
  if (![hue, saturation, lightness].every(Number.isFinite)) return undefined

  const amplitude = saturation * Math.min(lightness, 1 - lightness)
  const channel = (n: number) => {
    const k = (n + hue * 12) % 12
    return lightness - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return relativeLuminance(channel(0), channel(8), channel(4))
}

function parseOklab(space: 'oklab' | 'oklch', x: string, y: string, z: string) {
  const lightness = colorComponent(x, 1)
  const aOrChroma = colorComponent(y, 0.4)
  if (lightness === undefined || aOrChroma === undefined) return undefined
  if (space === 'oklab') {
    const b = colorComponent(z, 0.4)
    return b === undefined ? undefined : oklabLuminance(lightness, aOrChroma, b)
  }

  if (z.endsWith('%')) return undefined
  const degrees = z === 'none' ? 0 : Number.parseFloat(z)
  if (!Number.isFinite(degrees)) return undefined
  const hue = (degrees * Math.PI) / 180
  return oklabLuminance(lightness, aOrChroma * Math.cos(hue), aOrChroma * Math.sin(hue))
}

/**
 * Relative luminance of an opaque CSS color. Callers must resolve references
 * such as var() before the parser can interpret them.
 */
function stopLuminance(color: string): number | undefined {
  const value = color.trim().toLowerCase()

  const hex = value.match(/^#([0-9a-f]{3,8})$/)
  const digits = hex?.[1]
  if (digits) {
    const expanded = digits.length <= 4 ? [...digits].map((d) => d + d).join('') : digits
    if (expanded.length !== 6 && expanded.length !== 8) return undefined
    if (expanded.length === 8 && parseInt(expanded.slice(6, 8), 16) / 255 < 1) return undefined
    return relativeLuminance(
      parseInt(expanded.slice(0, 2), 16) / 255,
      parseInt(expanded.slice(2, 4), 16) / 255,
      parseInt(expanded.slice(4, 6), 16) / 255,
    )
  }

  // Both patterns capture the color space and the channel list. Reject
  // translucent stops before converting channels in any of the supported spaces.
  const match =
    value.match(/^(rgba?|hsla?|oklch|oklab)\(([^)]+)\)$/) ?? value.match(/^color\((srgb|srgb-linear)\s+([^)]+)\)$/)
  if (!match?.[2]) return undefined
  const space = match[1]
  const [x, y, z, opacity] = match[2].split(/[\s,/]+/).filter(Boolean)
  if (!x || !y || !z) return undefined
  const alpha = opacity === undefined ? 1 : unitValue(opacity, 1)
  if (alpha === undefined || alpha < 1) return undefined

  if (space === 'hsl' || space === 'hsla') return hslLuminance(x, y, z)
  if (space === 'oklch' || space === 'oklab') return parseOklab(space, x, y, z)

  // color() already uses unit channels. Only srgb-linear skips gamma decoding.
  const channel =
    space === 'rgb' || space === 'rgba'
      ? (token: string) => unitValue(token, 255)
      : (token: string) => colorComponent(token, 1)
  const r = channel(x)
  const g = channel(y)
  const b = channel(z)
  if (r === undefined || g === undefined || b === undefined) return undefined
  return space === 'srgb-linear' ? linearLuminance(r, g, b) : relativeLuminance(r, g, b)
}

/**
 * Pick the foreground with the higher minimum WCAG contrast across both stops.
 * Ties favor light. An unresolved or translucent stop leaves the choice open.
 * The winning foreground may still fall short on a mixed light/dark gradient.
 */
export function pickContrast(from: string | undefined, to: string | undefined): 'light' | 'dark' | undefined {
  const fromLuminance = from ? stopLuminance(from) : undefined
  const toLuminance = to ? stopLuminance(to) : undefined
  if (fromLuminance === undefined || toLuminance === undefined) return undefined
  const worstContrast = (foreground: number) =>
    Math.min(contrastRatio(foreground, fromLuminance), contrastRatio(foreground, toLuminance))
  return worstContrast(contrastDarkLuminance) > worstContrast(contrastLightLuminance) ? 'dark' : 'light'
}
