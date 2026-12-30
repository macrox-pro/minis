import { describe, expect, it } from 'vitest'

import {
  edgeEnabledIndex,
  editableSelectOptions,
  filterSelectOptions,
  findSelectOption,
  findSelectOptionMatch,
  findTypeaheadIndex,
  initialEnabledIndex,
  removeSelectOption,
  removeSelectValue,
  stepEnabledIndex,
  normalizeCreatedSelectOption,
  uniqueSelectValues,
} from './select-options'
import type { SelectOption } from './select-options'

const options: SelectOption[] = [
  { value: 'msk', label: 'Moscow' },
  { value: 'spb', label: 'Petersburg' },
  { value: 'kzn', label: 'Kazan', disabled: true },
  { value: 'ekb', label: 'Yekaterinburg' },
]

describe('select-options helpers', () => {
  it('filters by case-insensitive label substring, keeps all on blank queries and delegates to filterOption', () => {
    expect(filterSelectOptions(options, '  ')).toEqual(options)
    expect(filterSelectOptions(options, 'MO')).toEqual([options[0]])
    expect(filterSelectOptions(options, 'burg').map((option) => option.value)).toEqual(['spb', 'ekb'])
    expect(filterSelectOptions(options, 'zzz')).toEqual([])
    const byValue = (option: SelectOption, query: string) => option.value.startsWith(query)
    expect(filterSelectOptions(options, 'ek', byValue).map((option) => option.value)).toEqual(['ekb'])
    // Blank queries bypass a custom predicate so clearing restores every option.
    expect(filterSelectOptions(options, '', byValue)).toEqual(options)
  })

  it('resolves the first duplicate option and removes every occurrence of a value', () => {
    const duplicated = [options[0]!, { value: 'msk', label: 'Duplicate' }, options[1]!]
    expect(findSelectOption(duplicated, 'msk')).toBe(duplicated[0])
    expect(findSelectOption(duplicated, 'none')).toBeUndefined()
    expect(removeSelectOption(duplicated, 'msk')).toEqual([options[1]])
    expect(duplicated).toHaveLength(3)
  })

  it('keeps exact values ahead of case-insensitive trimmed label matches', () => {
    const collisions = [
      { value: 'city', label: 'Different' },
      { value: 'other', label: ' New   York ' },
    ]
    expect(findSelectOptionMatch(collisions, 'city', 'new york')).toBe(collisions[0])
    expect(findSelectOptionMatch(collisions, 'NYC', 'new   york')).toBe(collisions[1])
    expect(findSelectOptionMatch(collisions, 'nyc', 'NEW   YORK')).toBe(collisions[1])
  })

  it('shows query collisions through a custom filter and trims only Create edges', () => {
    const disabled = { value: 'nyc', label: 'New York', disabled: true }
    expect(editableSelectOptions([...options, disabled], 'nyc', () => false)).toEqual({
      visibleOptions: [disabled],
      createQuery: undefined,
    })
    expect(editableSelectOptions(options, '  New   York  ')).toEqual({
      visibleOptions: [],
      createQuery: 'New   York',
    })
  })

  it('validates created option payloads while preserving supported fields', () => {
    const created: SelectOption = {
      value: 'city:nyc',
      label: 'New York',
      description: 'Metro area',
      custom: false,
    }
    expect(normalizeCreatedSelectOption(created)).toEqual({ ...created, custom: true })
    expect(() => normalizeCreatedSelectOption({ value: '', label: 'City' })).toThrow(TypeError)
    expect(() => normalizeCreatedSelectOption({ value: 'city', label: '' })).toThrow(TypeError)
    expect(() => normalizeCreatedSelectOption({ value: 'city', label: 'City', disabled: false })).toThrow(TypeError)
  })

  it('dedupes and removes multi-selection values in order', () => {
    expect(uniqueSelectValues(['b', 'a', 'b', 'c', 'a'])).toEqual(['b', 'a', 'c'])
    expect(removeSelectValue(['b', 'a', 'c'], 'a')).toEqual(['b', 'c'])
    expect(removeSelectValue(['b'], 'missing')).toEqual(['b'])
  })

  it('steps through enabled options with wrap-around and resolves edges', () => {
    expect(stepEnabledIndex(options, 0, 1)).toBe(1)
    expect(stepEnabledIndex(options, 1, 1)).toBe(3)
    expect(stepEnabledIndex(options, 3, 1)).toBe(0)
    expect(stepEnabledIndex(options, 0, -1)).toBe(3)
    expect(stepEnabledIndex(options, 2, 1)).toBe(3)
    expect(stepEnabledIndex(options, -1, 1)).toBe(0)
    expect(stepEnabledIndex(options, 0, -1)).toBe(3)
    expect(stepEnabledIndex([], 0, 1)).toBe(-1)
    expect(stepEnabledIndex([{ value: 'a', label: 'A', disabled: true }], 0, 1)).toBe(-1)
    expect(edgeEnabledIndex(options, true)).toBe(0)
    expect(edgeEnabledIndex(options, false)).toBe(3)
    expect(edgeEnabledIndex([], true)).toBe(-1)
    expect(initialEnabledIndex(options, ['ekb'])).toBe(3)
    expect(initialEnabledIndex(options, ['kzn'])).toBe(0)
    expect(initialEnabledIndex(options, ['missing'])).toBe(0)
    expect(initialEnabledIndex([], [])).toBe(-1)
  })

  it('typeahead matches enabled labels from after the active option with wrap-around', () => {
    expect(findTypeaheadIndex(options, 'p', 0)).toBe(1)
    expect(findTypeaheadIndex(options, 'y', 1)).toBe(3)
    expect(findTypeaheadIndex(options, 'm', 0)).toBe(0)
    expect(findTypeaheadIndex(options, 'k', -1)).toBe(-1)
    expect(findTypeaheadIndex(options, '', 0)).toBe(-1)
    expect(findTypeaheadIndex(options, 'ye', -1)).toBe(3)
  })
})
