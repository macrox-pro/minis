import { fireEvent, render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Checkbox } from './checkbox'
import { Input } from './input'
import { PinInput } from './pin-input'
import { Radio } from './radio'
import { SegmentedControl } from './segmented-control'
import { NativeSelect } from './native-select'
import { Slider } from './slider'
import { Switch } from './switch'
import { Textarea } from './textarea'

describe('Forms native compatibility', () => {
  it('keeps the native ref on each focusable form control', () => {
    const inputRef = createRef<HTMLInputElement>()
    const textareaRef = createRef<HTMLTextAreaElement>()
    const checkboxRef = createRef<HTMLInputElement>()
    const radioRef = createRef<HTMLInputElement>()
    const selectRef = createRef<HTMLSelectElement>()
    const sliderRef = createRef<HTMLInputElement>()
    const switchRef = createRef<HTMLInputElement>()
    const segmentedRef = createRef<HTMLInputElement>()
    const pinRef = createRef<HTMLInputElement>()

    render(
      <>
        <Input ref={inputRef} aria-label="Input" />
        <Textarea ref={textareaRef} aria-label="Textarea" />
        <Checkbox ref={checkboxRef} aria-label="Checkbox" />
        <Radio ref={radioRef} aria-label="Radio" />
        <NativeSelect ref={selectRef} aria-label="Select">
          <option value="one">One</option>
        </NativeSelect>
        <Slider ref={sliderRef} aria-label="Slider" />
        <Switch ref={switchRef} aria-label="Switch" />
        <SegmentedControl
          items={[
            { value: 'a', label: 'A' },
            { value: 'b', label: 'B' },
          ]}
          ref={segmentedRef}
        />
        <PinInput ref={pinRef} />
      </>,
    )

    expect(inputRef.current).toBeInstanceOf(HTMLInputElement)
    expect(textareaRef.current).toBeInstanceOf(HTMLTextAreaElement)
    expect(checkboxRef.current).toBeInstanceOf(HTMLInputElement)
    expect(radioRef.current).toBeInstanceOf(HTMLInputElement)
    expect(selectRef.current).toBeInstanceOf(HTMLSelectElement)
    expect(sliderRef.current).toBeInstanceOf(HTMLInputElement)
    expect(switchRef.current).toBeInstanceOf(HTMLInputElement)
    expect(segmentedRef.current?.getAttribute('type')).toBe('radio')
    expect(pinRef.current?.getAttribute('data-slot')).toBe('pin-input-cell')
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
        <NativeSelect ref={selectRef} aria-label="Select" before="Pin">
          <option value="one">One</option>
        </NativeSelect>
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
        <NativeSelect aria-label="City" defaultValue="msk" name="city">
          <option value="msk">Moscow</option>
          <option value="spb">Petersburg</option>
        </NativeSelect>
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

  it('keeps name, disabled, and blur on the composite control inputs', () => {
    const onAlerts = vi.fn()
    const { getByLabelText } = render(
      <>
        <SegmentedControl
          items={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
          ]}
          name="period"
          onBlur={() => {}}
          aria-describedby="hint"
        />
        <Switch name="alerts" onChange={onAlerts} aria-describedby="hint">
          Alerts
        </Switch>
        <PinInput name="code" disabled />
      </>,
    )

    fireEvent.click(getByLabelText('Week'))
    fireEvent.click(getByLabelText('Alerts'))

    expect(getByLabelText('Week')).toHaveAttribute('name', 'period')
    expect(getByLabelText('Week')).toHaveAttribute('aria-describedby', 'hint')
    expect(getByLabelText('Alerts')).toBeChecked()
    expect(onAlerts).toHaveBeenCalled()
    expect(document.querySelector('input[type="hidden"][name="code"]')).not.toBeNull()
  })
})
