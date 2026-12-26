import { describe, expect, it } from 'vitest'

import { Default as Native, ReactHookForm, Validation } from '../.storybook/form.stories'

describe('Form documentation', () => {
  it.each(Object.entries({ Native, ReactHookForm, Validation }))(
    'shows the %s TSX example with a distinct email hint',
    (_, story) => {
      const source = story.parameters?.docs.source
      expect(source?.language).toBe('tsx')
      expect(source?.code).toContain("from '@macrox-pro/minis'")
      expect(source?.code).toContain('<Form')
      expect(source?.code).toContain('label="Email"')
      expect(source?.code).toMatch(/placeholder="[^"]+@example\.com"/)
      expect(source?.code).not.toMatch(/placeholder="(Email|Notes)"/i)
    },
  )
})
