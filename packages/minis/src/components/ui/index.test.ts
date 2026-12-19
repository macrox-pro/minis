import { describe, expect, it } from 'vitest'

import {
  Button,
  ButtonGroup,
  Caption,
  Code,
  Headline,
  IconButton,
  LargeTitle,
  Prose,
  Subheadline,
  Text,
  Title,
  buttonGroupVariants,
  buttonVariants,
  captionVariants,
  codeVariants,
  headlineVariants,
  iconButtonVariants,
  largeTitleVariants,
  proseVariants,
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

  it('exports Prose, Code, and their recipes from @macrox-pro/minis', () => {
    expect(typeof Prose).toBe('function')
    expect(typeof Code).toBe('function')
    expect(typeof proseVariants).toBe('function')
    expect(typeof codeVariants).toBe('function')
  })

  it('exports IconButton, ButtonGroup, and their recipes from @macrox-pro/minis', () => {
    expect(typeof IconButton).toBe('function')
    expect(typeof ButtonGroup).toBe('function')
    expect(typeof iconButtonVariants).toBe('function')
    expect(typeof buttonGroupVariants).toBe('function')
  })
})
