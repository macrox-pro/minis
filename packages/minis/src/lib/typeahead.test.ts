import { describe, expect, it } from 'vitest'

import { TYPEAHEAD_RESET_MS } from './typeahead'

describe('typeahead', () => {
  it('shares one reset window across typeahead consumers', () => {
    expect(TYPEAHEAD_RESET_MS).toBe(500)
  })
})
