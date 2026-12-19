import { describe, expect, it } from 'vitest'

import {
  Button,
  Caption,
  Headline,
  LargeTitle,
  Subheadline,
  Text,
  Title,
  buttonVariants,
  captionVariants,
  headlineVariants,
  largeTitleVariants,
  subheadlineVariants,
  textVariants,
  titleVariants,
} from '@macrox-pro/minis'

describe('ui barrel root exports', () => {
  it('exports every Typography component and recipe from @macrox-pro/minis', () => {
    expect(typeof LargeTitle).toBe('function')
    expect(typeof Title).toBe('function')
    expect(typeof Headline).toBe('function')
    expect(typeof Subheadline).toBe('function')
    expect(typeof Text).toBe('function')
    expect(typeof Caption).toBe('function')
    expect(typeof largeTitleVariants).toBe('function')
    expect(typeof titleVariants).toBe('function')
    expect(typeof headlineVariants).toBe('function')
    expect(typeof subheadlineVariants).toBe('function')
    expect(typeof textVariants).toBe('function')
    expect(typeof captionVariants).toBe('function')
  })

  it('exports Button and buttonVariants from @macrox-pro/minis', () => {
    expect(typeof Button).toBe('function')
    expect(typeof buttonVariants).toBe('function')
  })
})
