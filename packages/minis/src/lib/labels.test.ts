import { describe, expect, it } from 'vitest'

import {
  DEFAULT_LABELS,
  formatCreateOptionLabel,
  formatDeleteOptionLabel,
  formatFilterLabel,
  formatPinDigitLabel,
  formatRemoveLabel,
  formatMultiSelectSummaryLabel,
} from './labels'

describe('shared labels', () => {
  it('keeps one default value for each label meaning', () => {
    const values = Object.values(DEFAULT_LABELS)

    expect(new Set(values).size).toBe(values.length)
  })

  it('formats the labels that include caller-provided values', () => {
    expect(formatFilterLabel('Status')).toBe('Filter Status')
    expect(formatCreateOptionLabel('New item')).toBe('Create New item')
    expect(formatDeleteOptionLabel('Archived')).toBe('Delete option Archived')
    expect(formatRemoveLabel('Draft')).toBe('Remove Draft')
    expect(formatMultiSelectSummaryLabel(3)).toBe('3 selected')
    expect(formatPinDigitLabel(1, 4)).toBe('Digit 2 of 4')
  })
})
