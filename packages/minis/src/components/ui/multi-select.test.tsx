import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useState } from 'react'

import { renderWithHostBack } from '../../testing/host-back'
import { Field } from './field'
import { MultiSelect } from './multi-select'
import { Select } from './select'
import { Sheet } from './sheet'
import type { MultiSelectProps } from './multi-select'
import type { SelectOption } from './select'

const options: SelectOption[] = [
  { value: 'msk', label: 'Moscow' },
  { value: 'spb', label: 'Petersburg' },
  { value: 'kzn', label: 'Kazan', disabled: true },
  { value: 'ekb', label: 'Yekaterinburg' },
]

function stubMatchMedia(md: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: query.includes('48rem') ? md : false,
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      }) as MediaQueryList,
  )
}

function fieldOf(container: HTMLElement): HTMLElement {
  const field = container.querySelector<HTMLElement>('[data-slot="multi-select-field"]')
  expect(field).not.toBeNull()
  return field as HTMLElement
}

function triggerOf(container: HTMLElement): HTMLButtonElement {
  const trigger = container.querySelector<HTMLButtonElement>('[data-slot="multi-select"]')
  expect(trigger).not.toBeNull()
  return trigger as HTMLButtonElement
}

function editableInputOf(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>('[data-slot="multi-select-input"]')
  expect(input).not.toBeNull()
  return input as HTMLInputElement
}

function popupOf(slot: 'popover' | 'sheet'): HTMLElement {
  const node = document.querySelector<HTMLElement>(`[data-slot="${slot}"]`)
  expect(node).not.toBeNull()
  return node as HTMLElement
}

function listboxOf(): HTMLElement {
  const node = document.querySelector<HTMLElement>('[data-slot="multi-select-listbox"]')
  expect(node).not.toBeNull()
  return node as HTMLElement
}

function chipsOf(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>('[data-slot="multi-select-chip"]')]
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('MultiSelect field, chips and value', () => {
  it('renders the field wrapper, slots, trigger ARIA, ref and Field wiring', () => {
    stubMatchMedia(true)
    const ref = { current: null as HTMLButtonElement | null }
    const view = render(
      <MultiSelect
        ref={ref}
        aria-label="Cities"
        options={options}
        placeholder="Pick cities"
        before="Pin"
        after="More"
        defaultValue={['msk']}
      />,
    )
    const field = fieldOf(view.container)
    expect(field.tagName).toBe('DIV')
    expect(field.querySelector('[data-slot="multi-select-before"]')).toHaveTextContent('Pin')
    const after = field.querySelector('[data-slot="multi-select-after"]')
    expect(after).toHaveTextContent('More')
    expect(after?.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
    const trigger = triggerOf(view.container)
    expect(trigger.tagName).toBe('BUTTON')
    expect(trigger).toHaveAttribute('type', 'button')
    expect(trigger).toHaveAttribute('aria-label', 'Cities')
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger.getAttribute('aria-controls')).toMatch(/-listbox$/)
    expect(ref.current).toBe(trigger)
    expect(trigger.className).toContain('pointer-events-auto')
    expect(trigger.className).toContain('absolute')
    expect(trigger.className).toContain('-inset-px')
    const chip = chipsOf(view.container)[0] as HTMLElement
    expect(chip).toHaveTextContent('Moscow')
    const remove = chip.querySelector('[data-slot="multi-select-remove"]') as HTMLElement
    expect(remove).toHaveAttribute('aria-label', 'Remove Moscow')
    expect(remove.className).toContain('pointer-events-auto')
    expect(trigger.contains(chip)).toBe(false)
    expect(field.contains(trigger)).toBe(true)
    const values = field.querySelector('[data-slot="multi-select-values"]')
    expect(values?.contains(chip)).toBe(true)
    expect(values?.className).toContain('pointer-events-none')
    expect(trigger).not.toHaveTextContent('Moscow')
  })

  it('shows placeholder only without chips and wires Field label, description and invalid state to the trigger', () => {
    const view = render(
      <Field label="Cities" description="Choose destinations" error="Pick one">
        <MultiSelect options={options} placeholder="Pick cities" />
      </Field>,
    )
    const trigger = triggerOf(view.container)
    const label = view.container.querySelector('label') as HTMLLabelElement
    expect(trigger.id).toBe(label.htmlFor)
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger.getAttribute('aria-describedby')).toContain(
      view.container.querySelector('[data-slot="field-description"]')!.id,
    )
    expect(view.container.querySelector('[data-slot="multi-select-placeholder"]')).toHaveTextContent('Pick cities')
    view.unmount()

    const filled = render(
      <Field label="Cities" description="Choose destinations">
        <MultiSelect options={options} placeholder="Pick cities" defaultValue={['msk']} />
      </Field>,
    )
    expect(filled.container.querySelector('[data-slot="multi-select-placeholder"]')).toBeNull()
    expect(chipsOf(filled.container)).toHaveLength(1)
  })

  it('dedupes values on display and emit while preserving selection order', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const view = render(
      <MultiSelect
        aria-label="Cities"
        options={options}
        defaultValue={['spb', 'msk', 'spb']}
        onValueChange={onValueChange}
      />,
    )
    expect(chipsOf(view.container).map((chip) => chip.textContent)).toEqual(['Petersburg', 'Moscow'])
    const trigger = triggerOf(view.container)
    fireEvent.click(trigger)
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    fireEvent.click(screen.getByRole('option', { name: 'Yekaterinburg' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['spb', 'msk', 'ekb'])
  })

  it('toggles options without closing, deselects selected options and ignores disabled ones', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const view = render(
      <MultiSelect aria-label="Cities" options={options} defaultValue={['msk']} onValueChange={onValueChange} />,
    )
    const trigger = triggerOf(view.container)
    fireEvent.click(trigger)
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    const listbox = listboxOf()
    expect(listbox).toHaveAttribute('aria-multiselectable', 'true')
    expect(screen.getByRole('option', { name: 'Moscow' })).toHaveAttribute('aria-selected', 'true')
    fireEvent.click(screen.getByRole('option', { name: 'Petersburg' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['msk', 'spb'])
    expect(document.querySelector('[data-slot="popover"]')).not.toBeNull()
    fireEvent.click(screen.getByRole('option', { name: 'Moscow' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['spb'])
    expect(chipsOf(view.container)).toHaveLength(1)
    fireEvent.click(document.querySelector('[data-slot="multi-select-option"][aria-disabled="true"]') as HTMLElement)
    expect(onValueChange).toHaveBeenCalledTimes(2)
  })

  it('supports uncontrolled toggling with selection order and chip removal', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const view = render(<MultiSelect aria-label="Cities" options={options} onValueChange={onValueChange} />)
    fireEvent.click(triggerOf(view.container))
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    fireEvent.click(screen.getByRole('option', { name: 'Petersburg' }))
    fireEvent.click(screen.getByRole('option', { name: 'Moscow' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['spb', 'msk'])
    expect(chipsOf(view.container).map((chip) => chip.textContent)).toEqual(['Petersburg', 'Moscow'])
    fireEvent.click(screen.getByRole('button', { name: 'Remove Petersburg' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['msk'])
    expect(chipsOf(view.container)).toHaveLength(1)
    expect(triggerOf(view.container)).toHaveFocus()
  })

  it('renders option icons and renderValue in chips, and keeps unknown values as removable raw chips', () => {
    const onValueChange = vi.fn()
    const view = render(
      <MultiSelect
        aria-label="Cities"
        options={[{ ...options[0]!, icon: <svg data-testid="chip-icon" /> }, ...options.slice(1)]}
        defaultValue={['msk', 'ghost']}
        renderValue={(option) => <span data-testid={`chip-${option.value}`}>Custom {option.label}</span>}
        onValueChange={onValueChange}
      />,
    )
    const chips = chipsOf(view.container)
    expect(chips).toHaveLength(2)
    expect(chips[0]?.querySelector('[data-slot="multi-select-chip-icon"] svg')).not.toBeNull()
    expect(screen.getByTestId('chip-msk')).toHaveTextContent('Custom Moscow')
    expect(chips[1]).toHaveTextContent('ghost')
    fireEvent.click(screen.getByRole('button', { name: 'Remove ghost' }))
    expect(onValueChange).toHaveBeenCalledWith(['msk'])
    expect(chipsOf(view.container)).toHaveLength(1)
  })

  it('keeps a disabled selected option displayed and blocks chip removal', () => {
    const onValueChange = vi.fn()
    const view = render(
      <MultiSelect aria-label="Cities" options={options} defaultValue={['kzn']} onValueChange={onValueChange} />,
    )
    expect(chipsOf(view.container)[0]).toHaveTextContent('Kazan')
    fireEvent.click(screen.getByRole('button', { name: 'Remove Kazan' }))
    expect(onValueChange).not.toHaveBeenCalled()

    const disabled = render(
      <MultiSelect
        aria-label="Cities"
        options={options}
        defaultValue={['msk']}
        disabled
        onValueChange={onValueChange}
      />,
    )
    const trigger = triggerOf(disabled.container)
    expect(trigger).toBeDisabled()
    expect(disabled.container.querySelector('[data-slot="multi-select-remove"]')).toBeDisabled()
    expect(disabled.container.querySelector('[data-slot="multi-select-clear"]')).toBeNull()
    fireEvent.click(trigger)
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
    expect(disabled.container.querySelector('input[type="hidden"]')).toBeNull()
  })

  it('shows the clear button only while clearable, populated and enabled and clears the selection', () => {
    const onValueChange = vi.fn()
    const empty = render(<MultiSelect aria-label="Cities" options={options} clearable onValueChange={onValueChange} />)
    expect(empty.container.querySelector('[data-slot="multi-select-clear"]')).toBeNull()
    empty.unmount()

    const view = render(
      <MultiSelect
        aria-label="Cities"
        options={options}
        clearable
        defaultValue={['msk', 'spb']}
        onValueChange={onValueChange}
      />,
    )
    const clear = view.container.querySelector('[data-slot="multi-select-clear"]') as HTMLButtonElement
    expect(clear).toHaveAttribute('aria-label', 'Clear selection')
    expect(clear).toHaveAttribute('type', 'button')
    expect(clear).toHaveClass(
      'size-control-sm',
      'bg-transparent',
      'text-muted-foreground',
      'hover:bg-secondary',
      'hover:text-foreground',
      'active:brightness-100',
    )
    expect(clear.className).not.toContain('color-mix')
    expect(clear.className).not.toContain('active:brightness-pressed')
    expect(clear.className).toContain('[&_svg]:size-icon-sm')
    fireEvent.click(clear)
    expect(onValueChange).toHaveBeenCalledWith([])
    expect(chipsOf(view.container)).toHaveLength(0)
    expect(triggerOf(view.container)).toHaveFocus()
    view.unmount()

    const disabled = render(
      <MultiSelect
        aria-label="Cities"
        options={options}
        clearable
        disabled
        defaultValue={['msk']}
        onValueChange={onValueChange}
      />,
    )
    expect(disabled.container.querySelector('[data-slot="multi-select-clear"]')).toBeNull()
  })

  it('clears enabled and raw values while preserving disabled selected values', () => {
    const onValueChange = vi.fn()
    const view = render(
      <MultiSelect
        aria-label="Cities"
        options={options}
        clearable
        defaultValue={['msk', 'kzn']}
        onValueChange={onValueChange}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }))

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(['kzn'])
    expect(chipsOf(view.container)).toHaveLength(1)
    expect(chipsOf(view.container)[0]).toHaveTextContent('Kazan')
    expect(view.container.querySelector('[data-slot="multi-select-clear"]')).toBeNull()
  })
})

describe('MultiSelect popup, search, focus and overlay', () => {
  it('defaults to searchable, focuses the combobox input and removes the last chip on empty Backspace', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const view = render(
      <MultiSelect aria-label="Cities" options={options} defaultValue={['msk', 'spb']} onValueChange={onValueChange} />,
    )
    const trigger = triggerOf(view.container)
    fireEvent.click(trigger)
    const input = await waitFor(() => document.querySelector<HTMLInputElement>('[data-slot="multi-select-search"]')!)
    await waitFor(() => expect(input).toHaveFocus())
    expect(input).toHaveAttribute('role', 'combobox')
    expect(input).toHaveAttribute('aria-autocomplete', 'list')
    expect(input).toHaveAttribute('aria-controls', listboxOf().id)
    const listbox = listboxOf()
    expect(listbox).toHaveAttribute('aria-multiselectable', 'true')
    expect(listbox).not.toHaveAttribute('aria-activedescendant')
    expect(document.querySelector('[data-slot="multi-select-option"][aria-selected="true"]')).toHaveTextContent(
      'Moscow',
    )

    fireEvent.keyDown(input, { key: 'Backspace' })
    expect(onValueChange).toHaveBeenLastCalledWith(['msk'])
    expect(chipsOf(view.container)).toHaveLength(1)
    expect(document.querySelector('[data-slot="popover"]')).not.toBeNull()
    expect(input).toHaveFocus()

    fireEvent.change(input, { target: { value: 'kaz' } })
    expect(document.querySelectorAll('[data-slot="multi-select-option"]')).toHaveLength(1)
    fireEvent.click(document.querySelector('[data-slot="multi-select-option"]') as HTMLElement)
    expect(chipsOf(view.container)).toHaveLength(1)
  })

  it('supports non-searchable popups focused on the listbox with aria-activedescendant', async () => {
    stubMatchMedia(true)
    const view = render(<MultiSelect aria-label="Cities" options={options} searchable={false} />)
    fireEvent.click(triggerOf(view.container))
    const listbox = await waitFor(() => listboxOf())
    await waitFor(() => expect(listbox).toHaveFocus())
    expect(document.querySelector('[data-slot="multi-select-search"]')).toBeNull()
    expect(listbox).toHaveAttribute('aria-activedescendant')
    const active = document.getElementById(listbox.getAttribute('aria-activedescendant')!) as HTMLElement
    expect(active).toHaveTextContent('Moscow')
    fireEvent.keyDown(listbox, { key: 'ArrowDown' })
    expect(document.getElementById(listbox.getAttribute('aria-activedescendant')!)).toHaveTextContent('Petersburg')
    fireEvent.keyDown(listbox, { key: 'Enter' })
    expect(chipsOf(view.container)[0]).toHaveTextContent('Petersburg')
    expect(document.querySelector('[data-slot="popover"]')).not.toBeNull()
  })

  it('closes on Escape, returns focus to the trigger and keeps one host Back owner at both widths', async () => {
    for (const wide of [true, false]) {
      stubMatchMedia(wide)
      const { view, counts, connect } = renderWithHostBack(
        <MultiSelect aria-label="Cities" options={options} defaultValue={['msk']} />,
      )
      await connect()
      fireEvent.click(triggerOf(view.container))
      const slot = wide ? 'popover' : 'sheet'
      await waitFor(() => expect(popupOf(slot)).not.toBeNull())
      await waitFor(() => expect(document.querySelector('[data-slot="multi-select-search"]')).toHaveFocus())
      expect(counts.acquisitions).toBe(1)
      if (wide) expect(popupOf('popover')).not.toHaveAttribute('aria-modal', 'true')
      else expect(popupOf('sheet')).toHaveAttribute('aria-modal', 'true')
      fireEvent.click(await screen.findByTestId('host-back'))
      await waitFor(() => expect(document.querySelector(`[data-slot="${slot}"]`)).toBeNull())
      expect(counts.releases).toBe(1)
      await waitFor(() => expect(triggerOf(view.container)).toHaveFocus())
      view.unmount()
    }

    stubMatchMedia(true)
    const view = render(<MultiSelect aria-label="Cities" options={options} />)
    const trigger = triggerOf(view.container)
    fireEvent.click(trigger)
    await waitFor(() => expect(popupOf('popover')).not.toBeNull())
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('keeps the mobile Sheet open when toggling options and preserves search focus', async () => {
    stubMatchMedia(false)
    const onValueChange = vi.fn()
    const view = render(<MultiSelect aria-label="Cities" options={options} onValueChange={onValueChange} />)
    fireEvent.click(triggerOf(view.container))
    await waitFor(() => expect(popupOf('sheet')).not.toBeNull())
    const input = await waitFor(() => document.querySelector<HTMLInputElement>('[data-slot="multi-select-search"]')!)
    await waitFor(() => expect(input).toHaveFocus())
    fireEvent.click(screen.getByRole('option', { name: 'Moscow' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['msk'])
    expect(popupOf('sheet')).toHaveAttribute('data-state', 'open')
    expect(input).toHaveFocus()
    fireEvent.click(screen.getByRole('option', { name: 'Moscow' }))
    expect(onValueChange).toHaveBeenLastCalledWith([])
    expect(popupOf('sheet')).toHaveAttribute('data-state', 'open')
    expect(input).toHaveFocus()
  })

  it('closes on outside press or backdrop without changing selected values and returns focus to the trigger', async () => {
    for (const wide of [true, false]) {
      stubMatchMedia(wide)
      const onValueChange = vi.fn()
      const view = render(
        <MultiSelect aria-label="Cities" options={options} defaultValue={['msk']} onValueChange={onValueChange} />,
      )
      const trigger = triggerOf(view.container)
      fireEvent.click(trigger)
      const slot = wide ? 'popover' : 'sheet'
      await waitFor(() => expect(popupOf(slot)).not.toBeNull())
      if (wide) fireEvent.pointerDown(document.body)
      else fireEvent.mouseDown(document.querySelector('[data-slot="sheet-backdrop"]') as HTMLElement)
      await waitFor(() => expect(document.querySelector(`[data-slot="${slot}"]`)).toBeNull())
      expect(onValueChange).not.toHaveBeenCalled()
      expect(chipsOf(view.container)).toHaveLength(1)
      expect(chipsOf(view.container)[0]).toHaveTextContent('Moscow')
      await waitFor(() => expect(trigger).toHaveFocus())
      view.unmount()
    }
  })

  it('keeps the non-editable popup open on chips, clear and option presses and toggles it from the trigger', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const view = render(
      <MultiSelect
        aria-label="Cities"
        options={options}
        defaultValue={['msk', 'spb']}
        clearable
        onValueChange={onValueChange}
      />,
    )
    const trigger = triggerOf(view.container)
    fireEvent.click(trigger)
    await waitFor(() => expect(popupOf('popover')).not.toBeNull())
    const input = await waitFor(() => document.querySelector<HTMLInputElement>('[data-slot="multi-select-search"]')!)
    await waitFor(() => expect(input).toHaveFocus())

    fireEvent.pointerDown(input)
    fireEvent.mouseDown(input)
    fireEvent.click(input)
    expect(popupOf('popover')).toHaveAttribute('data-state', 'open')

    const listbox = listboxOf()
    fireEvent.pointerDown(listbox)
    fireEvent.mouseDown(listbox)
    fireEvent.click(listbox)
    expect(popupOf('popover')).toHaveAttribute('data-state', 'open')

    const chipRemove = view.container.querySelector('[data-slot="multi-select-remove"]') as HTMLElement
    fireEvent.pointerDown(chipRemove)
    fireEvent.mouseDown(chipRemove)
    fireEvent.click(chipRemove)
    expect(onValueChange).toHaveBeenLastCalledWith(['spb'])
    expect(popupOf('popover')).toHaveAttribute('data-state', 'open')

    const clear = view.container.querySelector('[data-slot="multi-select-clear"]') as HTMLElement
    fireEvent.pointerDown(clear)
    fireEvent.mouseDown(clear)
    fireEvent.click(clear)
    expect(onValueChange).toHaveBeenLastCalledWith([])
    expect(popupOf('popover')).toHaveAttribute('data-state', 'open')

    fireEvent.click(screen.getByRole('option', { name: 'Moscow' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['msk'])
    expect(popupOf('popover')).toHaveAttribute('data-state', 'open')

    fireEvent.click(trigger)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    expect(onValueChange).toHaveBeenLastCalledWith(['msk'])
  })

  it('closes the previous field when switching directly between open fields', async () => {
    stubMatchMedia(true)
    const view = render(
      <>
        <Select aria-label="City" options={options} defaultValue="msk" />
        <MultiSelect aria-label="Cities" options={options} defaultValue={['spb']} />
      </>,
    )
    const selectTrigger = view.container.querySelector<HTMLButtonElement>('[data-slot="select"]')!
    const multiTrigger = triggerOf(view.container)
    fireEvent.click(selectTrigger)
    await waitFor(() => expect(selectTrigger).toHaveAttribute('aria-expanded', 'true'))
    fireEvent.pointerDown(multiTrigger)
    fireEvent.click(multiTrigger)
    await waitFor(() => expect(selectTrigger).toHaveAttribute('aria-expanded', 'false'))
    await waitFor(() => expect(multiTrigger).toHaveAttribute('aria-expanded', 'true'))
    await waitFor(() => expect(document.querySelectorAll('[data-slot="popover"]')).toHaveLength(1))
    expect(document.querySelector('[data-slot="multi-select-listbox"]')).not.toBeNull()

    fireEvent.pointerDown(selectTrigger)
    fireEvent.click(selectTrigger)
    await waitFor(() => expect(multiTrigger).toHaveAttribute('aria-expanded', 'false'))
    await waitFor(() => expect(selectTrigger).toHaveAttribute('aria-expanded', 'true'))
    await waitFor(() => expect(document.querySelectorAll('[data-slot="popover"]')).toHaveLength(1))
    expect(document.querySelector('[data-slot="select-listbox"]')).not.toBeNull()
    expect(selectTrigger).toHaveTextContent('Moscow')
    expect(chipsOf(view.container)[0]).toHaveTextContent('Petersburg')
  })

  it('supports controlled search query and custom filter/empty content', async () => {
    stubMatchMedia(true)
    const onSearchChange = vi.fn()
    const view = render(
      <MultiSelect
        aria-label="Cities"
        options={options}
        searchValue=""
        onSearchChange={onSearchChange}
        filterOption={(option, query) => option.value.startsWith(query)}
        empty={<span data-testid="empty">Nothing</span>}
      />,
    )
    fireEvent.click(triggerOf(view.container))
    const input = await waitFor(() => document.querySelector<HTMLInputElement>('[data-slot="multi-select-search"]')!)
    expect(input).toHaveValue('')
    fireEvent.change(input, { target: { value: 'ek' } })
    expect(onSearchChange).toHaveBeenCalledWith('ek')
    // Controlled query stays empty until the caller updates it, so all options remain and empty is not shown.
    expect(input).toHaveValue('')
    expect(document.querySelectorAll('[data-slot="multi-select-option"]')).toHaveLength(4)
    fireEvent.change(input, { target: { value: '' } })
    expect(screen.queryByTestId('empty')).toBeNull()
    view.rerender(
      <MultiSelect
        aria-label="Cities"
        options={options}
        searchValue="nothing"
        onSearchChange={onSearchChange}
        filterOption={(option, query) => option.value.startsWith(query)}
        empty={<span data-testid="empty">Nothing</span>}
      />,
    )
    expect(screen.getByTestId('empty')).toHaveTextContent('Nothing')
    expect(document.querySelectorAll('[data-slot="multi-select-option"]')).toHaveLength(0)
  })

  it('emits composite blur once when focus leaves the field plus popup and not on internal focus moves', async () => {
    stubMatchMedia(true)
    const fieldBlur = vi.fn()
    const fieldView = render(
      <MultiSelect aria-label="Cities" options={options} defaultValue={['msk']} onBlur={fieldBlur} />,
    )
    const trigger = triggerOf(fieldView.container)
    const remove = fieldView.container.querySelector<HTMLButtonElement>('[data-slot="multi-select-remove"]')!
    remove.focus()
    fireEvent.blur(remove, { relatedTarget: trigger })
    expect(fieldBlur).not.toHaveBeenCalled()
    fireEvent.blur(remove, { relatedTarget: document.body })
    expect(fieldBlur).toHaveBeenCalledTimes(1)
    fieldView.unmount()

    const popupBlur = vi.fn()
    const popupView = render(
      <MultiSelect aria-label="Cities" options={options} defaultValue={['msk']} onBlur={popupBlur} />,
    )
    fireEvent.click(triggerOf(popupView.container))
    const input = await waitFor(() => document.querySelector<HTMLInputElement>('[data-slot="multi-select-search"]')!)
    await waitFor(() => expect(input).toHaveFocus())
    expect(popupBlur).not.toHaveBeenCalled()
    fireEvent.blur(input, { relatedTarget: triggerOf(popupView.container) })
    expect(popupBlur).not.toHaveBeenCalled()
    fireEvent.blur(input, { relatedTarget: document.body })
    expect(popupBlur).toHaveBeenCalledTimes(1)
  })

  it('cancels opening when onClick calls preventDefault', async () => {
    stubMatchMedia(false)
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
    const view = render(<MultiSelect aria-label="Cities" options={options} onClick={onClick} />)
    fireEvent.click(triggerOf(view.container))
    expect(onClick).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
  })
})

describe('MultiSelect editable options, forms and layout', () => {
  it('creates once on explicit Enter, clears the draft, and keeps empty-query Backspace for the last chip', async () => {
    stubMatchMedia(true)
    const createOption = vi.fn((input: string) => ({ value: `id:${input}`, label: `City ${input}` }))
    const onOptionsChange = vi.fn()
    const onValueChange = vi.fn()
    const view = render(
      <MultiSelect
        aria-label="Cities"
        options={options}
        defaultValue={['spb']}
        editable
        createOption={createOption}
        onOptionsChange={onOptionsChange}
        onValueChange={onValueChange}
      />,
    )
    const input = editableInputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    fireEvent.change(input, { target: { value: '  New City  ' } })
    expect(createOption).not.toHaveBeenCalled()
    expect(document.querySelector('[data-slot="multi-select-create-option"]')).toHaveTextContent('Create New City')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(createOption).toHaveBeenCalledTimes(1)
    expect(createOption).toHaveBeenCalledWith('New City')
    expect(onOptionsChange).toHaveBeenCalledWith([
      ...options,
      { value: 'id:New City', label: 'City New City', custom: true },
    ])
    expect(onValueChange).toHaveBeenCalledWith(['spb', 'id:New City'])
    expect(input).toHaveValue('')
    expect(popupOf('popover')).toHaveAttribute('data-state', 'open')
    expect(chipsOf(view.container)).toHaveLength(2)
    expect(chipsOf(view.container)[1]).toHaveTextContent('id:New City')

    fireEvent.keyDown(input, { key: 'Backspace' })
    expect(onValueChange).toHaveBeenLastCalledWith(['spb'])
    expect(chipsOf(view.container)).toHaveLength(1)
  })

  it('keeps a disabled last chip when empty-query Backspace is pressed', () => {
    const onValueChange = vi.fn()
    const view = render(
      <MultiSelect
        aria-label="Cities"
        options={options}
        defaultValue={['msk', 'kzn']}
        editable
        onValueChange={onValueChange}
      />,
    )
    const input = view.container.querySelector<HTMLInputElement>('[data-slot="multi-select-input"]')!

    fireEvent.keyDown(input, { key: 'Backspace' })

    expect(onValueChange).not.toHaveBeenCalled()
    expect(chipsOf(view.container)).toHaveLength(2)
    expect(chipsOf(view.container)[0]).toHaveTextContent('Moscow')
    expect(chipsOf(view.container)[1]).toHaveTextContent('Kazan')
  })

  it('manages only custom options and clears a deleted selected chip', async () => {
    stubMatchMedia(true)
    const selectedCustom: SelectOption = { value: 'mine', label: 'Personal city', custom: true }
    const remainingCustom: SelectOption = { value: 'saved', label: 'Saved city', custom: true }
    const onOptionsChange = vi.fn()
    const onValueChange = vi.fn()
    function ControlledMultiSelect() {
      const [available, setAvailable] = useState([...options, selectedCustom, remainingCustom])
      const [selected, setSelected] = useState(['msk', 'mine', 'spb'])
      return (
        <form>
          <MultiSelect
            aria-label="Cities"
            options={available}
            value={selected}
            name="cities"
            editable
            onOptionsChange={(next) => {
              onOptionsChange(next)
              setAvailable(next)
            }}
            onValueChange={(next) => {
              onValueChange(next)
              setSelected(next)
            }}
          />
        </form>
      )
    }
    const view = render(<ControlledMultiSelect />)
    const input = editableInputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    expect(screen.getByRole('button', { name: 'Edit options' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Delete option/ })).toBeNull()
    expect(document.querySelector('[data-slot="multi-select-active-remove"]')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
    const manageList = await waitFor(() => screen.getByRole('list', { name: 'Manage custom options' }))
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(manageList.querySelectorAll('[role="listitem"]')).toHaveLength(2)
    const manageRow = manageList.querySelector('[data-slot="multi-select-manage-row"]')
    expect(manageRow).toHaveClass('min-w-0', 'min-h-control-md', 'text-size-subheadline-2', 'leading-subheadline-2')
    expect(manageRow).toHaveAttribute('role', 'listitem')
    expect(manageRow).not.toHaveAttribute('tabindex')
    expect(manageRow).not.toHaveAttribute('aria-pressed')
    const label = manageRow?.querySelector('[data-slot="multi-select-manage-label"]')
    expect(label).toHaveClass('block', 'min-w-0', 'truncate')
    expect(manageList).toHaveTextContent('Personal city')
    expect(manageList).toHaveTextContent('Saved city')
    expect(manageList).not.toHaveTextContent('Moscow')
    fireEvent.click(screen.getByRole('button', { name: 'Delete option Personal city' }))
    expect(onOptionsChange).toHaveBeenCalledWith([...options, remainingCustom])
    expect(onValueChange).toHaveBeenLastCalledWith(['msk', 'spb'])
    expect(new FormData(view.container.querySelector('form') as HTMLFormElement).getAll('cities')).toEqual([
      'msk',
      'spb',
    ])
    await waitFor(() => expect(screen.getByRole('button', { name: 'Delete option Saved city' })).toHaveFocus())
    fireEvent.click(screen.getByRole('button', { name: 'Delete option Saved city' }))
    expect(onOptionsChange).toHaveBeenLastCalledWith(options)
    await waitFor(() => expect(listboxOf()).toBeInTheDocument())
    await waitFor(() => expect(input).toHaveFocus())
    expect(screen.queryByRole('list', { name: 'Manage custom options' })).toBeNull()
    expect(screen.queryByRole('button', { name: /Delete option/ })).toBeNull()
    expect(chipsOf(view.container).map((chip) => chip.textContent)).toEqual(['Moscow', 'Petersburg'])
  })

  it('keeps disabled custom options in Manage options without allowing deletion', async () => {
    stubMatchMedia(true)
    const disabledCustom: SelectOption = { value: 'blocked', label: 'Blocked city', custom: true, disabled: true }
    const onOptionsChange = vi.fn()
    const view = render(
      <MultiSelect
        aria-label="Cities"
        options={[...options, disabledCustom]}
        editable
        onOptionsChange={onOptionsChange}
      />,
    )
    editableInputOf(view.container).focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
    const deleteButton = await screen.findByRole('button', { name: 'Delete option Blocked city' })
    expect(deleteButton).toBeDisabled()
    fireEvent.click(deleteButton)
    expect(onOptionsChange).not.toHaveBeenCalled()
    expect(screen.getByRole('listitem')).toHaveTextContent('Blocked city')
  })

  it('keeps below-placement Tab order through clear and chips before Edit options', async () => {
    stubMatchMedia(true)
    const view = render(
      <MultiSelect
        aria-label="Cities"
        options={[...options, { value: 'mine', label: 'Personal city', custom: true }]}
        defaultValue={['mine']}
        editable
        chipsPlacement="below"
        clearable
      />,
    )
    const input = editableInputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    const clear = view.container.querySelector<HTMLButtonElement>('[data-slot="multi-select-clear"]')!
    const remove = view.container.querySelector<HTMLButtonElement>('[data-slot="multi-select-remove"]')!
    const inputTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    fireEvent(input, inputTab)
    expect(inputTab.defaultPrevented).toBe(false)

    clear.focus()
    const clearTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    fireEvent(clear, clearTab)
    expect(clearTab.defaultPrevented).toBe(false)

    remove.focus()
    fireEvent.keyDown(remove, { key: 'Tab' })
    expect(screen.getByRole('button', { name: 'Edit options' })).toHaveFocus()
  })

  it.each(['inline', 'below'] as const)(
    'hands forward Tab from Edit options to native navigation for %s chips',
    async (chipsPlacement) => {
      stubMatchMedia(true)
      const onBlur = vi.fn()
      const view = render(
        <>
          <MultiSelect
            aria-label="Cities"
            options={[...options, { value: 'mine', label: 'Personal city', custom: true }]}
            defaultValue={chipsPlacement === 'below' ? ['msk', 'spb', 'kzn'] : []}
            editable
            chipsPlacement={chipsPlacement}
            clearable
            onBlur={onBlur}
          />
          <button type="button" data-testid="next-control">
            Next
          </button>
          <button type="button" data-testid="later-control">
            Later
          </button>
        </>,
      )
      const input = editableInputOf(view.container)
      const next = screen.getByTestId('next-control')
      const later = screen.getByTestId('later-control')
      input.focus()
      await waitFor(() => expect(listboxOf()).not.toBeNull())
      const edit = screen.getByRole('button', { name: 'Edit options' })
      edit.focus()
      const popup = popupOf('popover')
      const exitTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
      fireEvent(edit, exitTab)

      expect(exitTab.defaultPrevented).toBe(false)
      expect(input).toHaveAttribute('aria-expanded', 'false')
      expect(popup).toHaveAttribute('inert')
      if (chipsPlacement === 'below') expect(screen.getByRole('button', { name: 'Remove Petersburg' })).toHaveFocus()
      else expect(input).toHaveFocus()

      next.focus()
      later.focus()
      await new Promise<void>((resolve) => window.setTimeout(resolve, 0))
      expect(later).toHaveFocus()
      expect(onBlur).toHaveBeenCalledTimes(1)

      input.focus()
      await waitFor(() => expect(listboxOf()).toBeInTheDocument())
      expect(popupOf('popover')).not.toHaveAttribute('inert')
    },
  )

  it('uses the visible clear button as the inline native Tab tail', async () => {
    stubMatchMedia(true)
    const onBlur = vi.fn()
    const view = render(
      <>
        <MultiSelect
          aria-label="Cities"
          options={[...options, { value: 'mine', label: 'Personal city', custom: true }]}
          defaultValue={['msk']}
          editable
          clearable
          onBlur={onBlur}
        />
        <button type="button" data-testid="next-control">
          Next
        </button>
      </>,
    )
    const input = editableInputOf(view.container)
    const next = screen.getByTestId('next-control')
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    const edit = screen.getByRole('button', { name: 'Edit options' })
    edit.focus()
    const clear = view.container.querySelector<HTMLButtonElement>('[data-slot="multi-select-clear"]')!
    const exitTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    fireEvent(edit, exitTab)

    expect(exitTab.defaultPrevented).toBe(false)
    expect(clear).toHaveFocus()
    expect(input).toHaveAttribute('aria-expanded', 'false')
    next.focus()
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('uses the last enabled below chip as the Manage Done native Tab tail', async () => {
    stubMatchMedia(true)
    const onBlur = vi.fn()
    const view = render(
      <>
        <MultiSelect
          aria-label="Cities"
          options={[...options, { value: 'mine', label: 'Personal city', custom: true }]}
          defaultValue={['msk', 'spb', 'kzn']}
          editable
          chipsPlacement="below"
          clearable
          onBlur={onBlur}
        />
        <button type="button" data-testid="next-control">
          Next
        </button>
      </>,
    )
    const input = editableInputOf(view.container)
    const next = screen.getByTestId('next-control')
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
    const done = await screen.findByRole('button', { name: 'Done' })
    done.focus()
    const popup = popupOf('popover')
    const exitTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    fireEvent(done, exitTab)

    expect(exitTab.defaultPrevented).toBe(false)
    expect(screen.getByRole('button', { name: 'Remove Petersburg' })).toHaveFocus()
    expect(screen.getByRole('button', { name: 'Remove Kazan' })).toBeDisabled()
    expect(popup).toHaveAttribute('inert')
    expect(input).toHaveAttribute('aria-expanded', 'false')
    next.focus()
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('keeps native Tab exit scoped inside an ancestor Sheet', async () => {
    stubMatchMedia(true)
    const onBlur = vi.fn()
    render(
      <Sheet open title="Preferences">
        <div>
          <MultiSelect
            aria-label="Cities"
            options={[...options, { value: 'mine', label: 'Personal city', custom: true }]}
            defaultValue={['mine']}
            editable
            chipsPlacement="below"
            onBlur={onBlur}
          />
          <button type="button" data-testid="next-control">
            Next in Sheet
          </button>
        </div>
      </Sheet>,
    )
    const input = screen.getByRole('combobox', { name: 'Cities' })
    const next = screen.getByTestId('next-control')
    input.focus()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Edit options' })).toBeInTheDocument())
    const edit = screen.getByRole('button', { name: 'Edit options' })
    const popup = popupOf('popover')
    const exitTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    fireEvent(edit, exitTab)

    expect(exitTab.defaultPrevented).toBe(false)
    expect(screen.getByRole('button', { name: 'Remove Personal city' })).toHaveFocus()
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(popup).toHaveAttribute('inert')
    expect(screen.getByRole('dialog', { name: 'Preferences' })).toBeInTheDocument()
    next.focus()
    expect(next).toHaveFocus()
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('supports below chips with a compact summary, wrapping row, and full-width editable input', () => {
    const view = render(
      <Field label="Cities" description="Choose destinations" error="Required" orientation="horizontal">
        <MultiSelect
          aria-label="Cities"
          options={options}
          defaultValue={['msk', 'spb', 'ekb']}
          chipsPlacement="below"
          renderSummary={() => null}
          before="Pin"
          after="End"
          dir="rtl"
        />
      </Field>,
    )
    const composite = view.container.querySelector('[data-slot="multi-select-composite"]')!
    const field = fieldOf(view.container)
    const trigger = triggerOf(view.container)
    const row = view.container.querySelector<HTMLElement>('[data-slot="multi-select-chips-below"]')!
    expect(composite.contains(field)).toBe(true)
    expect(field.querySelector('[data-slot="multi-select-before"]')).toHaveClass('start-padding-control-md')
    expect(field.querySelector('[data-slot="multi-select-after"]')).toHaveClass('end-padding-control-md')
    expect(field.querySelector('[data-slot="multi-select-before"]')).not.toHaveClass('left-padding-control-md')
    expect(field.querySelector('[data-slot="multi-select-after"]')).not.toHaveClass('right-padding-control-md')
    expect(row.querySelectorAll('[data-slot="multi-select-chip"]')).toHaveLength(3)
    expect(row.className).toContain('flex-wrap')
    expect(row.className).toContain(
      'ps-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
    )
    expect(composite).toHaveAttribute('dir', 'rtl')
    expect(row).not.toHaveClass('overflow-x-auto')
    expect(trigger).toHaveTextContent('3 selected')
    expect(field.querySelector('[data-slot="multi-select-chip"]')).toBeNull()
    expect(view.container.querySelector('[data-slot="field-description"]')).toBeInTheDocument()
    expect(view.container.querySelector('[data-slot="field-error"]')).toBeInTheDocument()
    expect(view.container.querySelector('[data-slot="field-checker"]')?.children).toHaveLength(2)
    view.unmount()

    const editable = render(
      <MultiSelect
        aria-label="Cities"
        options={options}
        defaultValue={['msk']}
        editable
        chipsPlacement="below"
        placeholder="Choose cities"
      />,
    )
    const input = editableInputOf(editable.container)
    expect(input).toHaveAttribute('placeholder', 'Choose cities')
    expect(input.className).toContain('w-full')
    expect(editable.container.querySelector('[data-slot="multi-select-chips-below"]')).toBeInTheDocument()
    editable.unmount()

    const customSummary = render(
      <MultiSelect
        aria-label="Cities"
        options={options}
        defaultValue={['msk', 'spb', 'ekb']}
        chipsPlacement="below"
        renderSummary={(count) => <span data-testid="summary">{count} destinations</span>}
      />,
    )
    expect(screen.getByTestId('summary')).toHaveTextContent('3 destinations')
    customSummary.unmount()

    const empty = render(
      <MultiSelect aria-label="Cities" options={options} chipsPlacement="below" placeholder="Choose cities" />,
    )
    expect(triggerOf(empty.container)).toHaveTextContent('Choose cities')
    expect(empty.container.querySelector('[data-slot="multi-select-chips-below"]')).toBeNull()

    const clearable = render(
      <MultiSelect
        aria-label="Cities"
        options={options}
        defaultValue={['msk', 'kzn']}
        chipsPlacement="below"
        clearable
      />,
    )
    fireEvent.click(clearable.container.querySelector('[data-slot="multi-select-clear"]') as HTMLElement)
    expect(chipsOf(clearable.container).map((chip) => chip.textContent)).toEqual(['Kazan'])
  })

  it('keeps local created options across prop identity and lets an external colliding value win', async () => {
    stubMatchMedia(true)
    const view = render(<MultiSelect aria-label="Cities" options={options} editable />)
    const input = editableInputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    fireEvent.change(input, { target: { value: 'New City' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(screen.getByRole('option', { name: 'New City' })).toBeInTheDocument()

    view.rerender(<MultiSelect aria-label="Cities" options={options.map((option) => ({ ...option }))} editable />)
    expect(screen.getByRole('option', { name: 'New City' })).toBeInTheDocument()

    const externalOptions = [...options, { value: 'New City', label: 'External city' }]
    view.rerender(<MultiSelect aria-label="Cities" options={externalOptions} editable />)
    expect(screen.getByRole('option', { name: 'External city' })).toBeInTheDocument()
    expect(document.querySelectorAll('[data-slot="multi-select-option"]')).toHaveLength(5)
  })

  it('shows the recreated label after deleting and creating a custom option with the same local value', async () => {
    stubMatchMedia(true)
    const createOption = vi.fn((input: string) => ({ value: 'id', label: input }))
    const view = render(<MultiSelect aria-label="Cities" options={options} editable createOption={createOption} />)
    const input = editableInputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).toBeInTheDocument())

    fireEvent.change(input, { target: { value: 'Alpha' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    await waitFor(() => expect(chipsOf(view.container).map((chip) => chip.textContent)).toEqual(['Alpha']))

    fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Delete option Alpha' }))
    await waitFor(() => expect(chipsOf(view.container)).toHaveLength(0))
    await waitFor(() => expect(listboxOf()).toBeInTheDocument())

    fireEvent.change(input, { target: { value: 'Beta' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    await waitFor(() => expect(chipsOf(view.container).map((chip) => chip.textContent)).toEqual(['Beta']))
    expect(createOption.mock.calls.map(([query]) => query)).toEqual(['Alpha', 'Beta'])
    expect(await screen.findAllByRole('option', { name: 'Beta' })).toHaveLength(1)
    expect(screen.queryByRole('option', { name: 'Alpha' })).toBeNull()
  })

  it('keeps the first option for duplicate values and scales chip lookup linearly', () => {
    const onValueChange = vi.fn()
    const duplicate = render(
      <MultiSelect
        aria-label="Cities"
        options={[
          { value: 'duplicate', label: 'First option' },
          { value: 'duplicate', label: 'Disabled duplicate', disabled: true },
        ]}
        value={['duplicate']}
        onValueChange={onValueChange}
      />,
    )
    const firstRemove = screen.getByRole('button', { name: 'Remove First option' })
    expect(firstRemove).toBeEnabled()
    fireEvent.click(firstRemove)
    expect(onValueChange).toHaveBeenCalledWith([])
    duplicate.unmount()

    let valueReads = 0
    const optionCount = 1000
    const optionsWithCountedReads: SelectOption[] = Array.from({ length: optionCount }, (_, index) => {
      const value = `city-${index}`
      return {
        get value() {
          valueReads += 1
          return value
        },
        label: `City ${index}`,
      }
    })
    const selected = Array.from({ length: 50 }, (_, index) => `city-${optionCount - 50 + index}`)
    const large = render(
      <MultiSelect
        aria-label="Large city list"
        options={optionsWithCountedReads}
        value={selected}
        chipsPlacement="below"
      />,
    )

    expect(chipsOf(large.container)).toHaveLength(selected.length)
    expect(valueReads).toBeLessThan(optionCount * 10)
  })

  it('submits committed hidden values and never names the draft input', () => {
    const view = render(
      <form>
        <MultiSelect
          aria-label="Cities"
          options={options}
          name="cities"
          value={['spb']}
          editable
          searchValue="draft query"
          onSearchChange={() => undefined}
        />
      </form>,
    )
    const form = view.container.querySelector('form') as HTMLFormElement
    const input = editableInputOf(view.container)
    expect(input).toHaveValue('draft query')
    expect(input).not.toHaveAttribute('name')
    expect(new FormData(form).getAll('cities')).toEqual(['spb'])
  })

  it('submits one hidden input per selected value in order only when named and enabled', () => {
    const view = render(
      <form>
        <MultiSelect aria-label="Cities" options={options} name="cities" value={['spb', 'msk']} />
      </form>,
    )
    const form = view.container.querySelector('form') as HTMLFormElement
    const inputs = [...form.querySelectorAll<HTMLInputElement>('input[type="hidden"][data-slot="multi-select-value"]')]
    expect(inputs.map((input) => input.name)).toEqual(['cities', 'cities'])
    expect(inputs.map((input) => input.value)).toEqual(['spb', 'msk'])
    expect(inputs.some((input) => input.hasAttribute('required') || input.hasAttribute('pattern'))).toBe(false)
    expect(new FormData(form).getAll('cities')).toEqual(['spb', 'msk'])

    const empty = render(
      <form>
        <MultiSelect aria-label="Cities" options={options} name="cities" value={[]} />
      </form>,
    )
    expect(new FormData(empty.container.querySelector('form') as HTMLFormElement).getAll('cities')).toEqual([])

    const disabled = render(
      <form>
        <MultiSelect aria-label="Cities" options={options} name="cities" value={['msk']} disabled />
      </form>,
    )
    expect(disabled.container.querySelectorAll('input[type="hidden"]')).toHaveLength(0)

    const unnamed = render(<MultiSelect aria-label="Cities" options={options} value={['msk']} />)
    expect(unnamed.container.querySelectorAll('input[type="hidden"]')).toHaveLength(0)
  })

  it('keeps deterministic field padding with before/after and clear control at each size', () => {
    for (const size of ['sm', 'md', 'lg'] as const) {
      const plain = render(<MultiSelect aria-label="Cities" options={options} size={size} />)
      const plainField = fieldOf(plain.container)
      expect(plainField.className).toContain(`min-h-control-${size}`)
      expect(plainField.className).toContain(
        `pe-[calc(var(--minis-padding-control-${size})+var(--minis-size-icon-${size})+var(--minis-gap-control-${size}))]`,
      )
      plain.unmount()

      const adorned = render(
        <MultiSelect
          aria-label="Cities"
          options={options}
          size={size}
          clearable
          defaultValue={[]}
          before="Pin"
          after="More"
        />,
      )
      const field = fieldOf(adorned.container)
      expect(field.className).toContain(
        `ps-[calc(var(--minis-padding-control-${size})+var(--minis-size-icon-${size})+var(--minis-gap-control-${size}))]`,
      )
      expect(field.className).toContain(
        `pe-[calc(var(--minis-padding-control-${size})+var(--minis-size-icon-${size})+var(--minis-size-icon-${size})+var(--minis-gap-control-${size})+var(--minis-gap-control-${size}))]`,
      )
      const after = adorned.container.querySelector('[data-slot="multi-select-after"]')
      const stack = after?.firstElementChild
      expect(stack?.className).toContain('inline-flex items-center')
      expect(stack?.className).toContain(`gap-gap-control-${size}`)
      expect(after?.className).toContain(`[&_svg]:size-icon-${size}`)
      adorned.unmount()

      const cleared = render(
        <MultiSelect
          aria-label="Cities"
          options={options}
          size={size}
          clearable
          defaultValue={['msk']}
          before="Pin"
          after="More"
        />,
      )
      expect(fieldOf(cleared.container).className).toContain(
        `pe-[calc(var(--minis-padding-control-${size})+var(--minis-size-icon-${size})+var(--minis-size-control-sm)+var(--minis-size-icon-${size})+var(--minis-gap-control-${size})+var(--minis-gap-control-${size})+var(--minis-gap-control-${size}))]`,
      )
      cleared.unmount()
    }
  })
})

describe('MultiSelect public types', () => {
  it('branches the native ref and event types with editable mode', () => {
    const buttonRef = (node: HTMLButtonElement | null) => void node
    const inputRef = (node: HTMLInputElement | null) => void node
    const buttonProps: MultiSelectProps = {
      options,
      ref: buttonRef,
      onClick: (event) => {
        const button: HTMLButtonElement = event.currentTarget
        void button
      },
    }
    const inputProps: MultiSelectProps = {
      options,
      editable: true,
      ref: inputRef,
      onClick: (event) => {
        const input: HTMLInputElement = event.currentTarget
        void input
      },
      createOption: (input) => ({ value: `city:${input}`, label: input }),
    }
    expect(buttonProps.options).toHaveLength(4)
    expect(inputProps.editable).toBe(true)

    // @ts-expect-error editable MultiSelect forwards its ref to an HTMLInputElement
    const wrongRefProps: MultiSelectProps = {
      options,
      editable: true,
      ref: buttonRef,
    }
    void wrongRefProps

    // @ts-expect-error createOption is available only in editable mode
    const wrongCreateProps: MultiSelectProps = {
      options,
      createOption: (input: string) => ({ value: input, label: input }),
    }
    void wrongCreateProps
  })
})
