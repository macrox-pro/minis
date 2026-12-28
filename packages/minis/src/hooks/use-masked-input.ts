import type { ChangeEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import { useControllableState } from '../lib/controllable-state'

type MaskedInputOptions<T> = {
  /** Controlled canonical value; omit to stay uncontrolled. */
  value?: T | null
  /** Initial canonical value when uncontrolled. */
  defaultValue: T | null
  /** Called when a valid value or `null` commits. */
  onValueChange?: (value: T | null) => void
  /** Changes whenever the visible pattern changes, so the text reformats. */
  formatSignature: string
  /** Print a canonical value in the current pattern. */
  formatValue: (value: T) => string
  /** Weave raw digits into the visible mask. */
  maskDigits: (digits: string) => string
  /** Whether the masked text fills every segment of the pattern. */
  isComplete: (masked: string) => boolean
  /** Parse complete masked text into a canonical value, or `null` when invalid. */
  parse: (masked: string) => T | null
  /** Extra validity rule (bounds/predicate); applied to parsed values. */
  isAllowed?: (value: T) => boolean
  /** Stable identity of a canonical value, used to resynchronize the text. */
  valueKey: (value: T) => string
}

type MaskedInputState<T> = {
  /** The committed canonical value (`null` when empty). */
  value: T | null
  /** The displayed masked text (may be partial or invalid). */
  text: string
  /** Whether the complete text is invalid or disallowed and uncommitted. */
  invalid: boolean
  /** Native `onChange` handler that masks, validates and commits. */
  handleChange: (event: ChangeEvent<HTMLInputElement>) => void
  /** Commit a canonical value (picker selection) and resync the text. */
  commit: (next: T | null) => void
}

/**
 * Shared state of the masked date/time inputs: the committed value follows the
 * Forms contract (uncontrolled without `value`), the text mirrors it while
 * allowing partial and invalid drafts, and a controlled `value` or pattern
 * change resynchronizes the text. Partial text never commits; empty text
 * commits `null`; a complete invalid or disallowed entry marks the field
 * invalid without committing; blur leaves the draft for correction.
 */
function useMaskedInput<T>({
  value,
  defaultValue,
  onValueChange,
  formatSignature,
  formatValue,
  maskDigits,
  isComplete,
  parse,
  isAllowed,
  valueKey,
}: MaskedInputOptions<T>): MaskedInputState<T> {
  const [committed, setCommitted] = useControllableState<T | null>({
    value,
    defaultValue,
    onChange: (next) => onValueChange?.(next),
  })
  const committedKey = committed == null ? '' : valueKey(committed)
  const synced = useRef({ key: committedKey, signature: formatSignature })
  const [text, setText] = useState(() => (committed == null ? '' : formatValue(committed)))
  const [invalid, setInvalid] = useState(false)

  useEffect(() => {
    if (synced.current.key === committedKey && synced.current.signature === formatSignature) return
    synced.current = { key: committedKey, signature: formatSignature }
    setText(committed == null ? '' : formatValue(committed))
    setInvalid(false)
  }, [committed, committedKey, formatSignature, formatValue])

  function commit(next: T | null) {
    const nextKey = next == null ? '' : valueKey(next)
    synced.current = { key: nextKey, signature: formatSignature }
    setText(next == null ? '' : formatValue(next))
    setInvalid(false)
    setCommitted(next)
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const digits = event.currentTarget.value.replace(/\D/g, '')
    if (digits === '') {
      commit(null)
      return
    }
    const masked = maskDigits(digits)
    setText(masked)
    if (!isComplete(masked)) {
      setInvalid(false)
      return
    }
    const parsed = parse(masked)
    if (parsed == null || isAllowed?.(parsed) === false) {
      setInvalid(true)
      return
    }
    commit(parsed)
  }

  return { value: committed, text, invalid, handleChange, commit }
}

export { useMaskedInput }
export type { MaskedInputOptions, MaskedInputState }
