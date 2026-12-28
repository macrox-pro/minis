/**
 * Explicit token-mask parsing shared by the masked date and time inputs. A
 * caller declares its tokens (`DD`/`MM`/`YYYY`, `HH`/`mm`) and this parser
 * validates an exact-case mask string into an ordered segment plan: every
 * token exactly once, the mask starting and ending with a token, and literal
 * separators that contain no ASCII letter or digit (so `DDxMMxYYYY`, `hh:mm`
 * or `DD1MMYYYY` can never silently reassemble into a different pattern, and
 * digits stay reserved for the segment values).
 */

interface TokenMask {
  /** Matched token spellings in mask order, e.g. `['DD', 'MM', 'YYYY']`. */
  order: readonly string[]
  /** Literal separators between adjacent tokens (`order.length - 1` entries, possibly empty). */
  literals: readonly string[]
  /** The mask verbatim; doubles as the input placeholder. */
  pattern: string
}

/** Greedy longest-match first, so `YYYY` wins before any shorter token. */
function matchToken(mask: string, start: number, tokens: readonly string[]): string | null {
  for (const token of tokens) {
    if (mask.startsWith(token, start)) return token
  }
  return null
}

/**
 * Parse a token mask, or return `null` when the mask is malformed: empty,
 * missing or duplicate tokens, a leading or trailing literal, or a literal
 * containing an ASCII letter or digit (separators are punctuation/space and
 * similar). Separators may be empty (`DDMMYYYY`) and may vary per gap
 * (`DD.MM-YYYY`). Matching is greedy longest-token-first regardless of the
 * caller's token order.
 */
function parseTokenMask(mask: string, tokens: readonly string[]): TokenMask | null {
  const sorted = [...tokens].toSorted((a, b) => b.length - a.length)
  const order: string[] = []
  const literals: string[] = []
  let pending = ''
  let index = 0
  while (index < mask.length) {
    const token = matchToken(mask, index, sorted)
    if (token != null) {
      if (order.includes(token)) return null
      if (order.length === 0 && pending !== '') return null
      if (order.length > 0) literals.push(pending)
      order.push(token)
      pending = ''
      index += token.length
      continue
    }
    const char = mask[index] ?? ''
    if (/[A-Za-z0-9]/.test(char)) return null
    pending += char
    index += 1
  }
  if (order.length !== tokens.length || pending !== '') return null
  return { order, literals, pattern: mask }
}

/** Join ordered segment strings with their per-gap literals. */
function joinWithLiterals(parts: readonly string[], literals: readonly string[]): string {
  let joined = ''
  for (const [index, part] of parts.entries()) {
    if (index > 0) joined += literals[index - 1] ?? ''
    joined += part
  }
  return joined
}

export { joinWithLiterals, parseTokenMask }
export type { TokenMask }
