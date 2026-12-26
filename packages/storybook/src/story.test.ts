import { describe, expect, it } from 'vitest'

import { Default as Native, ReactHookForm, Validation } from '../.storybook/form.stories'
import { Default, MenuEnd, ContentOnly } from '../.storybook/split.stories'

describe('Split documentation', () => {
  it('shows copyable source for both menu positions and lets Storybook infer simple examples', () => {
    expect(Default.parameters?.docs.source.code).toContain('<Split')
    expect(MenuEnd.parameters?.docs.source.code).toContain('menuPosition="end"')
    expect(ContentOnly.parameters?.docs.description.story).toContain('menu')
    expect(ContentOnly.parameters?.docs.source).toBeUndefined()
  })
})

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
