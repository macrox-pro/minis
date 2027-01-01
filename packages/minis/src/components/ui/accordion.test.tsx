import { act, fireEvent, render } from '@testing-library/react'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Accordion } from './accordion'
import type { AccordionItem, AccordionMultipleProps, AccordionProps, AccordionSingleProps } from './accordion'

const items = [
  { value: 'details', title: 'Details', content: 'Body copy' },
  { value: 'more', title: 'More', content: 'More copy' },
]

function compileTimeAccordionRejections() {
  type Props = Parameters<typeof Accordion>[0]
  const unionValue = 'details' as string | string[]
  const unionDefault = 'details' as string | string[]
  const arrayHandler = (value: string[]) => void value
  const stringHandler = (value: string) => void value

  // @ts-expect-error union value requires a discriminated type
  const unionValueProps: Props = { items, value: unionValue }
  // @ts-expect-error union defaultValue requires a discriminated type
  const unionDefaultProps: Props = { items, defaultValue: unionDefault }
  // @ts-expect-error single mode value must be a string
  const singleArrayValue: Props = { items, type: 'single', value: ['details'] }
  // @ts-expect-error single mode defaultValue must be a string
  const singleArrayDefault: Props = { items, type: 'single', defaultValue: ['details'] }
  // @ts-expect-error multiple mode defaultValue must be an array
  const multipleScalarDefault: Props = { items, type: 'multiple', defaultValue: 'details' }
  // @ts-expect-error multiple mode value must be an array
  const multipleScalarValue: Props = { items, type: 'multiple', value: 'details' }
  // @ts-expect-error single mode onValueChange receives a string
  const singleArrayCallback: Props = { items, type: 'single', onValueChange: arrayHandler }
  // @ts-expect-error multiple mode onValueChange receives an array
  const multipleScalarCallback: Props = { items, type: 'multiple', onValueChange: stringHandler }

  return [
    unionValueProps,
    unionDefaultProps,
    singleArrayValue,
    singleArrayDefault,
    multipleScalarDefault,
    multipleScalarValue,
    singleArrayCallback,
    multipleScalarCallback,
  ]
}

describe('Accordion', () => {
  it('keeps the panel inert when closed and toggles disclosure from the trigger', () => {
    const onValueChange = vi.fn()
    const { container, getByRole } = render(
      <Accordion
        items={[{ value: 'one', title: 'One', content: 'First body' }]}
        defaultValue=""
        onValueChange={onValueChange}
      />,
    )
    const panel = container.querySelector('[data-slot="accordion-content"]') as HTMLElement
    const trigger = getByRole('button', { name: 'One' })

    expect(panel).toHaveAttribute('data-state', 'closed')
    expect(panel).toHaveAttribute('inert')

    fireEvent.click(trigger)
    const opened = container.querySelector('[data-slot="accordion-content"]') as HTMLElement
    expect(opened).toHaveAttribute('data-state', 'open')
    expect(opened).not.toHaveAttribute('inert')
    expect(opened).toHaveAttribute('role', 'region')
    expect(opened.textContent).toContain('First body')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(onValueChange).toHaveBeenCalledWith('one')

    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(opened).toHaveAttribute('data-state', 'closed')
    expect(onValueChange).toHaveBeenLastCalledWith('')
  })

  it('preserves root identity, focus, and ARIA links across data-slot changes', () => {
    const ref = createRef<HTMLDivElement>()
    const onValueChange = vi.fn()
    const onRootClick = vi.fn()
    const { container, getByRole, rerender } = render(
      <Accordion
        ref={ref}
        items={items}
        defaultValue="details"
        onValueChange={onValueChange}
        onClick={onRootClick}
        data-slot="root"
      />,
    )
    const el = container.firstElementChild as HTMLDivElement
    const trigger = getByRole('button', { name: 'Details' })
    const region = getByRole('region', { name: 'Details' })

    expect(el).toHaveAttribute('data-slot', 'root')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', region.id)
    trigger.focus()
    expect(trigger).toHaveFocus()

    rerender(
      <Accordion
        ref={ref}
        items={items}
        defaultValue="details"
        onValueChange={onValueChange}
        onClick={onRootClick}
        data-slot={undefined}
      />,
    )
    expect(container.firstElementChild).toBe(el)
    expect(ref.current).toBe(el)
    expect(el).not.toHaveAttribute('data-slot')
    expect(getByRole('button', { name: 'Details' })).toBe(trigger)
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(getByRole('region', { name: 'Details' })).toBe(region)

    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(onValueChange).toHaveBeenCalledWith('')
    expect(onRootClick).toHaveBeenCalledTimes(1)
    expect(region).toHaveAttribute('data-state', 'closed')

    fireEvent.click(el)
    expect(onRootClick).toHaveBeenCalledTimes(2)
    expect(trigger).toHaveFocus()

    rerender(
      <Accordion
        ref={ref}
        items={items}
        defaultValue="details"
        onValueChange={onValueChange}
        onClick={onRootClick}
        data-slot={null}
      />,
    )
    expect(container.firstElementChild).toBe(el)
    expect(el).not.toHaveAttribute('data-slot')

    rerender(
      <Accordion ref={ref} items={items} defaultValue="details" onValueChange={onValueChange} onClick={onRootClick} />,
    )
    expect(container.firstElementChild).toBe(el)
    expect(el).toHaveAttribute('data-slot', 'accordion')
  })

  it('keeps panel labels valid for item values containing spaces', () => {
    const { getByRole } = render(
      <Accordion
        items={[{ value: 'account settings', title: 'Account', content: 'Body' }]}
        defaultValue="account settings"
      />,
    )
    expect(getByRole('button')).toHaveAttribute('aria-controls', getByRole('region', { name: 'Account' }).id)
  })

  it('keeps other expanded items open and preserves their order in multiple mode', () => {
    const onValueChange = vi.fn()
    const { getByRole } = render(
      <Accordion
        type="multiple"
        items={[
          { value: 'b', title: 'Two', content: 'B' },
          { value: 'a', title: 'One', content: 'A' },
        ]}
        defaultValue={['a']}
        onValueChange={onValueChange}
      />,
    )
    fireEvent.click(getByRole('button', { name: 'Two' }))
    expect(getByRole('region', { name: 'One' })).toBeVisible()
    fireEvent.click(getByRole('button', { name: 'One' }))
    expect(onValueChange.mock.calls).toEqual([[['a', 'b']], [['b']]])
  })

  it('ignores activation keys on a disabled trigger', () => {
    const onValueChange = vi.fn()
    const { getByRole } = render(
      <Accordion
        items={[{ value: 'a', title: 'One', content: 'Body', disabled: true }]}
        onValueChange={onValueChange}
      />,
    )
    fireEvent.keyDown(getByRole('button'), { key: 'Enter' })
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('preserves batched expansions in multiple mode', () => {
    const { getByText, getAllByRole } = render(<Accordion items={items} type="multiple" />)
    act(() => {
      getByText('Details').click()
      getByText('More').click()
    })
    expect(getAllByRole('button', { expanded: true })).toHaveLength(2)
  })

  it('reserves the empty string for closing a single accordion', () => {
    const change = vi.fn()
    const { getByRole, rerender } = render(<Accordion value="details" items={items} onValueChange={change} />)
    fireEvent.click(getByRole('button', { expanded: true }))
    expect(change).toHaveBeenCalledWith('')
    rerender(<Accordion items={items} value="" />)
    expect(getByRole('button', { name: 'Details' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('narrows single and multiple props and reports the matching value shape', () => {
    const typedItems: AccordionItem[] = items
    const singleValues: string[] = []
    const multipleValues: string[][] = []
    const singleProps: AccordionSingleProps = {
      items: typedItems,
      defaultValue: 'details',
      onValueChange: (value) => singleValues.push(value.toUpperCase()),
    }
    const multipleProps: AccordionMultipleProps = {
      type: 'multiple',
      items: typedItems,
      defaultValue: ['details'],
      onValueChange: (value) => multipleValues.push(value.map((entry) => entry.toUpperCase())),
    }
    const propsUnion: AccordionProps = multipleProps
    expect(propsUnion.type).toBe('multiple')

    const single = render(<Accordion {...singleProps} />)
    fireEvent.click(single.getByRole('button', { name: 'Details' }))
    expect(singleValues).toEqual([''])
    single.unmount()

    const multiple = render(<Accordion {...multipleProps} />)
    fireEvent.click(multiple.getByRole('button', { name: 'More' }))
    expect(multipleValues).toEqual([['DETAILS', 'MORE']])
    multiple.unmount()

    function ControlledAccordion() {
      const [value, setValue] = useState('details')
      return <Accordion items={items} value={value} onValueChange={setValue} />
    }
    const controlled = render(<ControlledAccordion />)
    fireEvent.click(controlled.getByRole('button', { name: 'Details' }))
    expect(controlled.getByRole('button', { name: 'Details' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('rejects mismatched value and callback shapes at compile time', () => {
    expect(compileTimeAccordionRejections()).toHaveLength(8)
  })
})
