import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Checkbox } from './checkbox'
import { Input } from './input'
import { Radio } from './radio'
import { Select } from './select'
import { Slider } from './slider'
import { Textarea } from './textarea'

describe('Forms native compatibility', () => {
  it('keeps the native ref on each focusable form control', () => {
    const inputRef = createRef<HTMLInputElement>()
    const textareaRef = createRef<HTMLTextAreaElement>()
    const checkboxRef = createRef<HTMLInputElement>()
    const radioRef = createRef<HTMLInputElement>()
    const selectRef = createRef<HTMLSelectElement>()
    const sliderRef = createRef<HTMLInputElement>()

    render(
      <>
        <Input ref={inputRef} aria-label="Input" />
        <Textarea ref={textareaRef} aria-label="Textarea" />
        <Checkbox ref={checkboxRef} aria-label="Checkbox" />
        <Radio ref={radioRef} aria-label="Radio" />
        <Select ref={selectRef} aria-label="Select">
          <option value="one">One</option>
        </Select>
        <Slider ref={sliderRef} aria-label="Slider" />
      </>,
    )

    expect(inputRef.current).toBeInstanceOf(HTMLInputElement)
    expect(textareaRef.current).toBeInstanceOf(HTMLTextAreaElement)
    expect(checkboxRef.current).toBeInstanceOf(HTMLInputElement)
    expect(radioRef.current).toBeInstanceOf(HTMLInputElement)
    expect(selectRef.current).toBeInstanceOf(HTMLSelectElement)
    expect(sliderRef.current).toBeInstanceOf(HTMLInputElement)
  })

  it('keeps the native ref on adorned form controls', () => {
    const inputRef = createRef<HTMLInputElement>()
    const textareaRef = createRef<HTMLTextAreaElement>()
    const selectRef = createRef<HTMLSelectElement>()
    const sliderRef = createRef<HTMLInputElement>()

    render(
      <>
        <Input ref={inputRef} aria-label="Input" before="Find" />
        <Textarea ref={textareaRef} aria-label="Textarea" before="Edit" />
        <Select ref={selectRef} aria-label="Select" before="Pin">
          <option value="one">One</option>
        </Select>
        <Slider ref={sliderRef} aria-label="Slider" before="Quiet" />
      </>,
    )

    expect(inputRef.current).toBeInstanceOf(HTMLInputElement)
    expect(textareaRef.current).toBeInstanceOf(HTMLTextAreaElement)
    expect(selectRef.current).toBeInstanceOf(HTMLSelectElement)
    expect(sliderRef.current).toBeInstanceOf(HTMLInputElement)
  })

  it('stays uncontrolled when value or checked is omitted', () => {
    const { getByLabelText } = render(
      <>
        <Input aria-label="Email" defaultValue="ada@example.com" name="email" />
        <Textarea aria-label="Notes" defaultValue="Hello" name="notes" />
        <Checkbox aria-label="Subscribe" defaultChecked name="subscribe" />
        <Radio aria-label="Plan" defaultChecked name="plan" value="free" />
        <Select aria-label="City" defaultValue="msk" name="city">
          <option value="msk">Moscow</option>
          <option value="spb">Petersburg</option>
        </Select>
        <Slider aria-label="Volume" defaultValue={40} name="volume" />
      </>,
    )

    expect(getByLabelText('Email')).toHaveValue('ada@example.com')
    expect(getByLabelText('Notes')).toHaveValue('Hello')
    expect(getByLabelText('Subscribe')).toBeChecked()
    expect(getByLabelText('Plan')).toBeChecked()
    expect(getByLabelText('City')).toHaveValue('msk')
    expect(getByLabelText('Volume')).toHaveValue('40')
  })

  it('forwards native name, disabled, and change events for register-style wiring', () => {
    const onEmail = vi.fn()
    const onSubscribe = vi.fn()
    const { getByLabelText } = render(
      <>
        <Input aria-label="Email" name="email" onChange={onEmail} />
        <Checkbox aria-label="Subscribe" name="subscribe" onChange={onSubscribe} />
        <Input aria-label="Locked" disabled name="locked" />
      </>,
    )

    fireEvent.change(getByLabelText('Email'), { target: { value: 'next' } })
    fireEvent.click(getByLabelText('Subscribe'))

    expect(getByLabelText('Email')).toHaveAttribute('name', 'email')
    expect(onEmail).toHaveBeenCalled()
    expect(getByLabelText('Subscribe')).toBeChecked()
    expect(onSubscribe).toHaveBeenCalled()
    expect(getByLabelText('Locked')).toBeDisabled()
  })
})
