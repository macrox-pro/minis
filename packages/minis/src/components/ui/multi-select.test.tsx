import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { renderWithHostBack } from '../../testing/host-back'
import { stubMatchMedia } from '../../testing/media'
import { findListbox, findPopup, findSearchInput, popupOf, tabKey } from '../../testing/select-control'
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

function listboxOf(): HTMLElement {
  const node = document.querySelector<HTMLElement>('[data-slot="multi-select-listbox"]')
  expect(node).not.toBeNull()
  return node as HTMLElement
}

function chipsOf(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>('[data-slot="multi-select-chip"]')]
}

async function focusEditable(container: HTMLElement): Promise<HTMLInputElement> {
  const input = editableInputOf(container)
  input.focus()
  await findListbox()
  return input
}

async function mountedActiveOption(input: HTMLInputElement): Promise<HTMLElement> {
  let active: HTMLElement | null = null
  await waitFor(() => {
    const id = input.getAttribute('aria-activedescendant')
    expect(id).toBeTruthy()
    active = id == null ? null : document.getElementById(id)
    expect(active).toHaveAttribute('role', 'option')
    const listboxId = input.getAttribute('aria-controls')
    expect(listboxId).toBeTruthy()
    expect(document.getElementById(listboxId!)?.contains(active)).toBe(true)
  })
  return active!
}

beforeEach(() => {
  stubMatchMedia({ md: true, reducedMotion: false })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('MultiSelect', () => {
  it('applies a caller class only to the root field', () => {
    const { container } = render(<MultiSelect className="max-w-screen-sm" options={options} />)

    expect(fieldOf(container)).toHaveClass('max-w-screen-sm')
    expect(triggerOf(container)).not.toHaveClass('max-w-screen-sm')
  })

  it('uses localized popup, clear and chip-removal labels', async () => {
    render(
      <MultiSelect
        options={options}
        defaultValue={['msk']}
        clearable
        defaultOpen
        labels={{
          dialogTitle: 'Choose cities',
          listbox: 'Available cities',
          search: 'Find cities',
          searchPlaceholder: 'Filter city names',
          clearSelection: 'Clear chosen cities',
          getRemoveLabel: (label) => `Remove city ${label}`,
        }}
      />,
    )

    await screen.findByRole('dialog', { name: 'Choose cities' })
    expect(screen.getByRole('listbox', { name: 'Available cities' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Find cities' })).toHaveAttribute('placeholder', 'Filter city names')
    expect(screen.getByRole('button', { name: 'Clear chosen cities' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Remove city Moscow' })).toBeInTheDocument()
  })

  it('keeps editable active descendants mounted through server rendering and hydration', async () => {
    const many: SelectOption[] = Array.from({ length: 80 }, (_, index) => ({
      value: `option-${index + 1}`,
      label: `Option ${index + 1}`,
    }))
    const element = <MultiSelect aria-label="Cities" options={many} defaultValue={['option-80']} editable defaultOpen />
    const html = renderToString(element)
    expect(html).not.toContain('aria-activedescendant=')
    expect(html).not.toContain('role="option"')

    const container = document.createElement('div')
    container.innerHTML = html
    document.body.append(container)
    const recoverableErrors: unknown[] = []
    let root: ReturnType<typeof hydrateRoot> | undefined
    try {
      await act(async () => {
        root = hydrateRoot(container, element, { onRecoverableError: (error) => recoverableErrors.push(error) })
      })
      const input = container.querySelector<HTMLInputElement>('[data-slot="multi-select-input"]')!
      await waitFor(() => {
        const activeId = input.getAttribute('aria-activedescendant')
        expect(activeId).toBeTruthy()
        const active = document.getElementById(activeId!)
        expect(active).toHaveAttribute('role', 'option')
        expect(active).toHaveAttribute('aria-posinset', '80')
        expect(document.getElementById(input.getAttribute('aria-controls')!)?.contains(active)).toBe(true)
      })
      expect(recoverableErrors).toEqual([])
    } finally {
      if (root) await act(async () => root?.unmount())
      container.remove()
    }
  })

  describe('field, chips and value', () => {
    it('wires Field, slots, trigger ARIA and ref and hides the placeholder when filled', () => {
      const ref = { current: null as HTMLButtonElement | null }
      const view = render(
        <Field label="Cities" description="Choose destinations" error="Pick one">
          <MultiSelect
            ref={ref}
            aria-label="Cities"
            options={options}
            placeholder="Pick cities"
            before="Pin"
            after="More"
          />
        </Field>,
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
      const label = view.container.querySelector('label') as HTMLLabelElement
      expect(label.htmlFor).toBe(trigger.id)
      expect(trigger).toHaveAttribute('aria-invalid', 'true')
      expect(trigger.getAttribute('aria-describedby')).toContain(
        view.container.querySelector('[data-slot="field-description"]')!.id,
      )
      expect(view.container.querySelector('[data-slot="multi-select-placeholder"]')).toHaveTextContent('Pick cities')
      view.unmount()

      const filled = render(<MultiSelect options={options} placeholder="Pick cities" defaultValue={['msk']} />)
      expect(filled.container.querySelector('[data-slot="multi-select-placeholder"]')).toBeNull()
      const chip = chipsOf(filled.container)[0] as HTMLElement
      expect(chip).toHaveTextContent('Moscow')
      const remove = chip.querySelector('[data-slot="multi-select-remove"]') as HTMLElement
      expect(remove).toHaveAttribute('aria-label', 'Remove Moscow')
      const filledField = fieldOf(filled.container)
      const filledTrigger = triggerOf(filled.container)
      expect(filledTrigger.contains(chip)).toBe(false)
      expect(filledField.contains(filledTrigger)).toBe(true)
      expect(filledField.querySelector('[data-slot="multi-select-values"]')?.contains(chip)).toBe(true)
      expect(filledTrigger).not.toHaveTextContent('Moscow')
    })

    it('dedupes and preserves values, toggles without closing and supports chip removal', async () => {
      const onValueChange = vi.fn()
      const view = render(
        <MultiSelect options={options} defaultValue={['spb', 'msk', 'spb']} onValueChange={onValueChange} />,
      )
      expect(chipsOf(view.container).map((chip) => chip.textContent)).toEqual(['Petersburg', 'Moscow'])
      const trigger = triggerOf(view.container)
      fireEvent.click(trigger)
      await findListbox()
      expect(listboxOf()).toHaveAttribute('aria-multiselectable', 'true')
      expect(screen.getByRole('option', { name: 'Moscow' })).toHaveAttribute('aria-selected', 'true')
      fireEvent.click(screen.getByRole('option', { name: 'Yekaterinburg' }))
      expect(onValueChange).toHaveBeenLastCalledWith(['spb', 'msk', 'ekb'])
      expect(document.querySelector('[data-slot="popover"]')).not.toBeNull()
      fireEvent.click(screen.getByRole('option', { name: 'Moscow' }))
      expect(onValueChange).toHaveBeenLastCalledWith(['spb', 'ekb'])
      expect(chipsOf(view.container)).toHaveLength(2)
      fireEvent.click(document.querySelector('[data-slot="multi-select-option"][aria-disabled="true"]') as HTMLElement)
      expect(onValueChange).toHaveBeenCalledTimes(2)
      fireEvent.click(screen.getByRole('button', { name: 'Remove Petersburg' }))
      expect(onValueChange).toHaveBeenLastCalledWith(['ekb'])
      expect(chipsOf(view.container)).toHaveLength(1)
      expect(trigger).toHaveFocus()
      view.unmount()

      const uncontrolled = render(<MultiSelect options={options} onValueChange={onValueChange} />)
      fireEvent.click(triggerOf(uncontrolled.container))
      await findListbox()
      fireEvent.click(screen.getByRole('option', { name: 'Petersburg' }))
      fireEvent.click(screen.getByRole('option', { name: 'Moscow' }))
      expect(onValueChange).toHaveBeenLastCalledWith(['spb', 'msk'])
      expect(chipsOf(uncontrolled.container).map((chip) => chip.textContent)).toEqual(['Petersburg', 'Moscow'])
    })

    it('renders option icons and renderValue in chips, and keeps unknown values as removable raw chips', () => {
      const onValueChange = vi.fn()
      const view = render(
        <MultiSelect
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
      const view = render(<MultiSelect options={options} defaultValue={['kzn']} onValueChange={onValueChange} />)
      expect(chipsOf(view.container)[0]).toHaveTextContent('Kazan')
      fireEvent.click(screen.getByRole('button', { name: 'Remove Kazan' }))
      expect(onValueChange).not.toHaveBeenCalled()

      const disabled = render(
        <MultiSelect options={options} defaultValue={['msk']} disabled onValueChange={onValueChange} />,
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

    it('shows the clear button only while clearable and populated and preserves disabled selected values', () => {
      const onValueChange = vi.fn()
      const empty = render(<MultiSelect options={options} clearable onValueChange={onValueChange} />)
      expect(empty.container.querySelector('[data-slot="multi-select-clear"]')).toBeNull()
      empty.unmount()

      const view = render(
        <MultiSelect options={options} clearable defaultValue={['msk', 'spb']} onValueChange={onValueChange} />,
      )
      const clear = view.container.querySelector('[data-slot="multi-select-clear"]') as HTMLButtonElement
      expect(clear).toHaveAttribute('aria-label', 'Clear selection')
      expect(clear).toHaveAttribute('type', 'button')
      fireEvent.click(clear)
      expect(onValueChange).toHaveBeenCalledWith([])
      expect(chipsOf(view.container)).toHaveLength(0)
      expect(triggerOf(view.container)).toHaveFocus()
      view.unmount()

      const disabled = render(
        <MultiSelect options={options} clearable disabled defaultValue={['msk']} onValueChange={onValueChange} />,
      )
      expect(disabled.container.querySelector('[data-slot="multi-select-clear"]')).toBeNull()
      disabled.unmount()

      onValueChange.mockClear()
      const mixed = render(
        <MultiSelect options={options} clearable defaultValue={['msk', 'kzn']} onValueChange={onValueChange} />,
      )
      fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }))
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(['kzn'])
      expect(chipsOf(mixed.container)).toHaveLength(1)
      expect(chipsOf(mixed.container)[0]).toHaveTextContent('Kazan')
      expect(mixed.container.querySelector('[data-slot="multi-select-clear"]')).toBeNull()
    })
  })

  describe('popup, search, focus and overlay', () => {
    it('defaults to searchable, focuses the combobox input and removes the last chip on empty Backspace', async () => {
      const onValueChange = vi.fn()
      const view = render(<MultiSelect options={options} defaultValue={['msk', 'spb']} onValueChange={onValueChange} />)
      const trigger = triggerOf(view.container)
      fireEvent.click(trigger)
      const input = await findSearchInput()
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

    it('focuses non-searchable popups on the listbox with aria-activedescendant', async () => {
      const view = render(<MultiSelect options={options} searchable={false} />)
      fireEvent.click(triggerOf(view.container))
      const listbox = await findListbox()
      await act(async () => {})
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

    it('virtualizes long lists while keeping a distant selected option active and mounted', async () => {
      const many: SelectOption[] = Array.from({ length: 5_000 }, (_, index) => ({
        value: `option-${index + 1}`,
        label: `Option ${index + 1}`,
      }))
      render(<MultiSelect options={many} defaultValue={['option-5000']} searchable={false} defaultOpen />)
      await findPopup('popover')
      const listbox = listboxOf()
      await waitFor(() => expect(listbox).toHaveFocus())

      const activeId = listbox.getAttribute('aria-activedescendant')!
      const active = document.getElementById(activeId)!
      expect(active).toHaveAttribute('aria-posinset', '5000')
      expect(active).toHaveAttribute('aria-setsize', '5000')
      expect(listbox.contains(active)).toBe(true)
      expect(listbox.querySelectorAll('[data-slot="multi-select-option"]').length).toBeLessThan(30)

      fireEvent.keyDown(listbox, { key: 'Home' })
      await waitFor(() => {
        const next = document.getElementById(listbox.getAttribute('aria-activedescendant')!)
        expect(next).toHaveAttribute('aria-posinset', '1')
      })
      expect(listbox.querySelectorAll('[data-slot="multi-select-option"]').length).toBeLessThan(30)
    })

    it('keeps a selected disabled option unavailable while preserving its selected state', async () => {
      render(<MultiSelect options={options} defaultValue={['kzn']} searchable={false} defaultOpen />)
      await findPopup('popover')
      const listbox = listboxOf()
      const disabled = listbox.querySelector<HTMLElement>('[data-slot="multi-select-option"][aria-disabled="true"]')!

      expect(disabled).toHaveAttribute('data-disabled', 'true')
      expect(disabled).toHaveClass('text-muted-foreground')
      expect(disabled).toHaveAttribute('aria-selected', 'true')
      expect(disabled.querySelector('[data-slot="multi-select-option-check"]')).not.toBeNull()
      expect(document.getElementById(listbox.getAttribute('aria-activedescendant')!)).not.toBe(disabled)
    })

    it('closes on Escape, returns focus to the trigger and keeps one host Back owner at both widths', async () => {
      for (const wide of [true, false]) {
        stubMatchMedia({ md: wide, reducedMotion: false })
        const { view, counts, connect } = renderWithHostBack(<MultiSelect options={options} defaultValue={['msk']} />)
        await connect()
        fireEvent.click(triggerOf(view.container))
        const slot = wide ? 'popover' : 'sheet'
        await findPopup(slot)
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

      stubMatchMedia({ md: true, reducedMotion: false })
      const view = render(<MultiSelect options={options} />)
      const trigger = triggerOf(view.container)
      fireEvent.click(trigger)
      await findPopup('popover')
      fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      await waitFor(() => expect(trigger).toHaveFocus())
    })

    it('keeps the mobile Sheet open when toggling options and preserves search focus', async () => {
      stubMatchMedia({ md: false, reducedMotion: false })
      const onValueChange = vi.fn()
      const view = render(<MultiSelect options={options} onValueChange={onValueChange} />)
      fireEvent.click(triggerOf(view.container))
      await findPopup('sheet')
      const input = await findSearchInput()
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
        stubMatchMedia({ md: wide, reducedMotion: false })
        const onValueChange = vi.fn()
        const view = render(<MultiSelect options={options} defaultValue={['msk']} onValueChange={onValueChange} />)
        const trigger = triggerOf(view.container)
        fireEvent.click(trigger)
        const slot = wide ? 'popover' : 'sheet'
        await findPopup(slot)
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
      const onValueChange = vi.fn()
      const view = render(
        <MultiSelect options={options} defaultValue={['msk', 'spb']} clearable onValueChange={onValueChange} />,
      )
      const trigger = triggerOf(view.container)
      fireEvent.click(trigger)
      await findPopup('popover')
      const input = await findSearchInput()
      await waitFor(() => expect(input).toHaveFocus())
      const press = (element: Element) => {
        fireEvent.pointerDown(element)
        fireEvent.mouseDown(element)
        fireEvent.click(element)
      }

      press(input)
      expect(popupOf('popover')).toHaveAttribute('data-state', 'open')
      press(listboxOf())
      expect(popupOf('popover')).toHaveAttribute('data-state', 'open')
      press(view.container.querySelector('[data-slot="multi-select-remove"]') as HTMLElement)
      expect(onValueChange).toHaveBeenLastCalledWith(['spb'])
      expect(popupOf('popover')).toHaveAttribute('data-state', 'open')
      press(view.container.querySelector('[data-slot="multi-select-clear"]') as HTMLElement)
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
      const view = render(
        <>
          <Select aria-label="City" options={options} defaultValue="msk" />
          <MultiSelect options={options} defaultValue={['spb']} />
        </>,
      )
      const selectTrigger = view.container.querySelector<HTMLButtonElement>('[data-slot="select"]')!
      const multiTrigger = triggerOf(view.container)
      fireEvent.click(selectTrigger)
      await waitFor(() => expect(selectTrigger).toHaveAttribute('aria-expanded', 'true'))
      fireEvent.pointerDown(multiTrigger)
      await act(async () => {})
      fireEvent.click(multiTrigger)
      await waitFor(() => expect(selectTrigger).toHaveAttribute('aria-expanded', 'false'))
      await waitFor(() => expect(multiTrigger).toHaveAttribute('aria-expanded', 'true'))
      await waitFor(() => expect(document.querySelectorAll('[data-slot="popover"]')).toHaveLength(1))
      expect(document.querySelector('[data-slot="multi-select-listbox"]')).not.toBeNull()

      fireEvent.pointerDown(selectTrigger)
      await act(async () => {})
      fireEvent.click(selectTrigger)
      await waitFor(() => expect(multiTrigger).toHaveAttribute('aria-expanded', 'false'))
      await waitFor(() => expect(selectTrigger).toHaveAttribute('aria-expanded', 'true'))
      await waitFor(() => expect(document.querySelectorAll('[data-slot="popover"]')).toHaveLength(1))
      expect(document.querySelector('[data-slot="select-listbox"]')).not.toBeNull()
      expect(selectTrigger).toHaveTextContent('Moscow')
      expect(chipsOf(view.container)[0]).toHaveTextContent('Petersburg')
    })

    it('supports controlled search query and custom filter/empty content', async () => {
      const onSearchChange = vi.fn()
      const view = render(
        <MultiSelect
          options={options}
          searchValue=""
          onSearchChange={onSearchChange}
          filterOption={(option, query) => option.value.startsWith(query)}
          empty={<span data-testid="empty">Nothing</span>}
        />,
      )
      fireEvent.click(triggerOf(view.container))
      const input = await findSearchInput()
      expect(input).toHaveValue('')
      fireEvent.change(input, { target: { value: 'ek' } })
      expect(onSearchChange).toHaveBeenCalledWith('ek')
      expect(input).toHaveValue('')
      expect(document.querySelectorAll('[data-slot="multi-select-option"]')).toHaveLength(4)
      fireEvent.change(input, { target: { value: '' } })
      expect(screen.queryByTestId('empty')).toBeNull()
      view.rerender(
        <MultiSelect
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
      const fieldBlur = vi.fn()
      const fieldView = render(<MultiSelect options={options} defaultValue={['msk']} onBlur={fieldBlur} />)
      const trigger = triggerOf(fieldView.container)
      const remove = fieldView.container.querySelector<HTMLButtonElement>('[data-slot="multi-select-remove"]')!
      remove.focus()
      fireEvent.blur(remove, { relatedTarget: trigger })
      expect(fieldBlur).not.toHaveBeenCalled()
      fireEvent.blur(remove, { relatedTarget: document.body })
      expect(fieldBlur).toHaveBeenCalledTimes(1)
      fieldView.unmount()

      const popupBlur = vi.fn()
      const popupView = render(<MultiSelect options={options} defaultValue={['msk']} onBlur={popupBlur} />)
      fireEvent.click(triggerOf(popupView.container))
      const input = await findSearchInput()
      await waitFor(() => expect(input).toHaveFocus())
      expect(popupBlur).not.toHaveBeenCalled()
      fireEvent.blur(input, { relatedTarget: triggerOf(popupView.container) })
      expect(popupBlur).not.toHaveBeenCalled()
      fireEvent.blur(input, { relatedTarget: document.body })
      expect(popupBlur).toHaveBeenCalledTimes(1)
    })

    it('cancels opening when onClick calls preventDefault', async () => {
      stubMatchMedia({ md: false, reducedMotion: false })
      const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
      const view = render(<MultiSelect options={options} onClick={onClick} />)
      fireEvent.click(triggerOf(view.container))
      expect(onClick).toHaveBeenCalledTimes(1)
      await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    })
  })

  describe('editable options, forms and layout', () => {
    it('publishes only mounted active rows while filtering, reopening and rendering without virtualization', async () => {
      const view = render(<MultiSelect options={options} editable virtual={false} />)
      const input = await focusEditable(view.container)
      const first = await mountedActiveOption(input)

      fireEvent.keyDown(input, { key: 'ArrowDown' })
      const next = await mountedActiveOption(input)
      expect(next).not.toBe(first)

      fireEvent.change(input, { target: { value: 'Petersburg' } })
      expect(await mountedActiveOption(input)).toHaveTextContent('Petersburg')

      fireEvent.change(input, { target: { value: 'no matching city' } })
      expect(await mountedActiveOption(input)).toHaveAttribute('data-slot', 'multi-select-create-option')

      view.rerender(<MultiSelect options={[]} editable virtual={false} />)
      fireEvent.change(input, { target: { value: '' } })
      await waitFor(() => expect(input).not.toHaveAttribute('aria-activedescendant'))
      expect(document.querySelector('[data-slot="multi-select-empty"]')).toBeInTheDocument()

      fireEvent.keyDown(input, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      expect(input).not.toHaveAttribute('aria-activedescendant')
      view.rerender(<MultiSelect options={options} editable virtual={false} />)
      fireEvent.change(input, { target: { value: 'Petersburg' } })
      await waitFor(() => expect(popupOf('popover')).not.toBeNull())
      expect(await mountedActiveOption(input)).toHaveTextContent('Petersburg')
    })

    it('points the editable active descendant at a mounted Create row', async () => {
      const view = render(
        <MultiSelect options={options} editable createOption={(query) => ({ value: query, label: query })} />,
      )
      const input = await focusEditable(view.container)
      fireEvent.change(input, { target: { value: 'New place' } })
      const active = await mountedActiveOption(input)
      expect(active).toHaveAttribute('data-slot', 'multi-select-create-option')
      expect(active).toHaveTextContent('Create New place')
    })

    it('reopens after Escape with the newly typed draft and keeps selected values submitted', async () => {
      const onValueChange = vi.fn()
      const view = render(
        <form>
          <MultiSelect options={options} defaultValue={['msk']} name="cities" editable onValueChange={onValueChange} />
        </form>,
      )
      const input = await focusEditable(view.container)

      fireEvent.keyDown(input, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      fireEvent.change(input, { target: { value: 'Petersburg' } })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).not.toBeNull())

      expect(input).toHaveValue('Petersburg')
      expect(onValueChange).not.toHaveBeenCalled()
      expect(new FormData(view.container.querySelector('form')!).getAll('cities')).toEqual(['msk'])
    })

    it('repeats open requests for a controlled closed editable popup without changing committed values', () => {
      const onOpenChange = vi.fn()
      const onSearchChange = vi.fn()
      const onValueChange = vi.fn()
      const view = render(
        <form>
          <MultiSelect
            options={options}
            value={['msk']}
            name="cities"
            open={false}
            editable
            onOpenChange={onOpenChange}
            onSearchChange={onSearchChange}
            onValueChange={onValueChange}
          />
        </form>,
      )
      const input = editableInputOf(view.container)
      input.focus()
      fireEvent.change(input, { target: { value: 'Petersburg' } })
      fireEvent.change(input, { target: { value: '' } })

      expect(onOpenChange.mock.calls.map(([next]) => next)).toEqual([true, true, true])
      expect(onSearchChange.mock.calls.map(([query]) => query)).toEqual(['Petersburg', ''])
      expect(onValueChange).not.toHaveBeenCalled()
      expect(input).toHaveValue('')
      expect(chipsOf(view.container)).toHaveLength(1)
      expect(new FormData(view.container.querySelector('form')!).getAll('cities')).toEqual(['msk'])
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    })

    it('activates the editable field from passive mousedown and click, opening once and preserving the focused draft', async () => {
      const onFocus = vi.fn()
      const onBlur = vi.fn()
      const onOpenChange = vi.fn()
      const view = render(
        <>
          <MultiSelect
            options={options}
            defaultValue={['msk']}
            editable
            onFocus={onFocus}
            onBlur={onBlur}
            onOpenChange={onOpenChange}
          />
          <button type="button" data-testid="outside">
            Outside
          </button>
        </>,
      )
      const field = fieldOf(view.container)
      const input = editableInputOf(view.container)

      expect(fireEvent.mouseDown(field, { button: 0 })).toBe(false)
      expect(input).not.toHaveFocus()
      fireEvent.click(field, { button: 0 })
      await findListbox()
      expect(input).toHaveFocus()
      expect(onFocus).toHaveBeenCalledTimes(1)
      expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true])
      expect(onBlur).not.toHaveBeenCalled()

      fireEvent.change(input, { target: { value: 'Peters' } })
      input.setSelectionRange(2, 2)
      expect(fireEvent.mouseDown(field, { button: 0 })).toBe(false)
      fireEvent.click(field, { button: 0 })
      expect(input).toHaveValue('Peters')
      expect(input.selectionStart).toBe(2)
      expect(input.selectionEnd).toBe(2)
      expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true])
      expect(onFocus).toHaveBeenCalledTimes(1)

      fireEvent.keyDown(input, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      expect(input).toHaveFocus()
      fireEvent.click(field, { button: 0 })
      await findListbox()
      expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true, false, true])
      expect(onFocus).toHaveBeenCalledTimes(1)
      expect(onBlur).not.toHaveBeenCalled()

      screen.getByTestId('outside').focus()
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      expect(onBlur).toHaveBeenCalledTimes(1)
      view.unmount()

      const refusedOpenChange = vi.fn()
      const refusedFocus = vi.fn()
      const refused = render(
        <form>
          <MultiSelect
            options={options}
            value={['msk']}
            name="cities"
            editable
            open={false}
            onOpenChange={refusedOpenChange}
            onFocus={refusedFocus}
          />
        </form>,
      )
      const refusedField = fieldOf(refused.container)
      const refusedInput = editableInputOf(refused.container)
      fireEvent.click(refusedField, { button: 0 })
      expect(refusedInput).toHaveFocus()
      expect(refusedFocus).toHaveBeenCalledTimes(1)
      expect(refusedOpenChange.mock.calls.map(([open]) => open)).toEqual([true])
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()
      fireEvent.click(refusedField, { button: 0 })
      expect(refusedOpenChange.mock.calls.map(([open]) => open)).toEqual([true])
      expect(refusedInput).toHaveValue('')
      expect(chipsOf(refused.container)).toHaveLength(1)
      expect(new FormData(refused.container.querySelector('form')!).getAll('cities')).toEqual(['msk'])
    })

    it('removes a closed chip and clears without reopening, restoring focus and retaining disabled values', async () => {
      const onValueChange = vi.fn()
      const onOpenChange = vi.fn()
      const onFocus = vi.fn()
      const view = render(
        <form>
          <MultiSelect
            options={options}
            defaultValue={['spb', 'kzn', 'msk']}
            name="cities"
            editable
            clearable
            onValueChange={onValueChange}
            onOpenChange={onOpenChange}
            onFocus={onFocus}
          />
        </form>,
      )
      const form = view.container.querySelector('form') as HTMLFormElement
      const field = fieldOf(view.container)
      const input = editableInputOf(view.container)
      expect(new FormData(form).getAll('cities')).toEqual(['spb', 'kzn', 'msk'])

      const removeMoscow = screen.getByRole('button', { name: 'Remove Moscow' })
      removeMoscow.focus()
      expect(removeMoscow).toHaveFocus()
      fireEvent.click(removeMoscow)
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(['spb', 'kzn'])
      expect(chipsOf(view.container).map((chip) => chip.textContent)).toEqual(['Petersburg', 'Kazan'])
      expect(input).toHaveFocus()
      expect(onFocus).toHaveBeenCalledTimes(1)
      expect(onOpenChange).not.toHaveBeenCalled()
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()
      expect(new FormData(form).getAll('cities')).toEqual(['spb', 'kzn'])

      const clear = screen.getByRole('button', { name: 'Clear selection' })
      clear.focus()
      fireEvent.click(clear)
      expect(onValueChange).toHaveBeenCalledTimes(2)
      expect(onValueChange).toHaveBeenLastCalledWith(['kzn'])
      expect(chipsOf(view.container).map((chip) => chip.textContent)).toEqual(['Kazan'])
      expect(input).toHaveFocus()
      expect(onFocus).toHaveBeenCalledTimes(2)
      expect(onOpenChange).not.toHaveBeenCalled()
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()
      expect(new FormData(form).getAll('cities')).toEqual(['kzn'])
      expect(screen.getByRole('button', { name: 'Remove Kazan' })).toBeDisabled()
      expect(view.container.querySelector('[data-slot="multi-select-clear"]')).toBeNull()

      fireEvent.click(field, { button: 0 })
      await findListbox()
      expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true])
      expect(input).toHaveFocus()
    })

    it('keeps custom after actions, native input clicks and disabled or non-primary surfaces separate from field activation', async () => {
      const onInputClick = vi.fn()
      const onAfterClick = vi.fn()
      const onOpenChange = vi.fn()
      const view = render(
        <MultiSelect
          options={options}
          defaultValue={['msk']}
          editable
          onClick={onInputClick}
          onOpenChange={onOpenChange}
          after={
            <button type="button" data-testid="after-action" onClick={onAfterClick}>
              After
            </button>
          }
        />,
      )
      const field = fieldOf(view.container)
      const input = editableInputOf(view.container)
      const afterAction = screen.getByTestId('after-action')

      expect(fireEvent.mouseDown(field, { button: 1 })).toBe(true)
      fireEvent.click(field, { button: 1 })
      expect(input).not.toHaveFocus()
      expect(onOpenChange).not.toHaveBeenCalled()

      expect(fireEvent.mouseDown(afterAction, { button: 0 })).toBe(true)
      fireEvent.click(afterAction)
      expect(onAfterClick).toHaveBeenCalledTimes(1)
      expect(input).not.toHaveFocus()
      expect(onInputClick).not.toHaveBeenCalled()
      expect(onOpenChange).not.toHaveBeenCalled()
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()

      expect(fireEvent.mouseDown(input, { button: 0 })).toBe(true)
      input.focus()
      fireEvent.click(input)
      await findListbox()
      expect(onInputClick).toHaveBeenCalledTimes(1)
      expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true])
      expect(input).toHaveFocus()
      view.unmount()

      const disabledOpenChange = vi.fn()
      const disabled = render(
        <MultiSelect options={options} defaultValue={['msk']} editable disabled onOpenChange={disabledOpenChange} />,
      )
      const disabledField = fieldOf(disabled.container)
      const disabledInput = editableInputOf(disabled.container)
      expect(fireEvent.mouseDown(disabledField, { button: 0 })).toBe(true)
      fireEvent.click(disabledField, { button: 0 })
      expect(disabledInput).not.toHaveFocus()
      expect(disabledOpenChange).not.toHaveBeenCalled()
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    })

    it('creates once on explicit Enter, clears the draft, and keeps empty-query Backspace for the last chip', async () => {
      const createOption = vi.fn((input: string) => ({ value: `id:${input}`, label: `City ${input}` }))
      const onOptionsChange = vi.fn()
      const onValueChange = vi.fn()
      const view = render(
        <MultiSelect
          options={options}
          defaultValue={['spb']}
          editable
          createOption={createOption}
          onOptionsChange={onOptionsChange}
          onValueChange={onValueChange}
        />,
      )
      const input = await focusEditable(view.container)
      fireEvent.change(input, { target: { value: '  New City  ' } })
      expect(createOption).not.toHaveBeenCalled()
      expect(document.querySelector('[data-slot="multi-select-create-option"]')).toHaveTextContent('Create New City')
      fireEvent.keyDown(input, { key: 'Enter' })
      expect(createOption).toHaveBeenCalledExactlyOnceWith('New City')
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
        <MultiSelect options={options} defaultValue={['msk', 'kzn']} editable onValueChange={onValueChange} />,
      )
      const input = view.container.querySelector<HTMLInputElement>('[data-slot="multi-select-input"]')!

      fireEvent.keyDown(input, { key: 'Backspace' })

      expect(onValueChange).not.toHaveBeenCalled()
      expect(chipsOf(view.container)).toHaveLength(2)
      expect(chipsOf(view.container)[0]).toHaveTextContent('Moscow')
      expect(chipsOf(view.container)[1]).toHaveTextContent('Kazan')
    })

    it('manages only custom options and clears a deleted selected chip', async () => {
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
      const input = await focusEditable(view.container)
      expect(screen.queryByRole('button', { name: /Delete option/ })).toBeNull()
      expect(document.querySelector('[data-slot="multi-select-active-remove"]')).toBeNull()

      fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
      const manageList = await screen.findByRole('list', { name: 'Manage custom options' })
      expect(screen.queryByRole('listbox')).toBeNull()
      expect(manageList.querySelectorAll('[role="listitem"]')).toHaveLength(2)
      const manageRow = manageList.querySelector('[data-slot="multi-select-manage-row"]')
      expect(manageRow).toHaveAttribute('role', 'listitem')
      expect(manageRow).toHaveTextContent('Personal city')
      expect(manageRow).not.toHaveAttribute('tabindex')
      expect(manageRow).not.toHaveAttribute('aria-pressed')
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
      await findListbox()
      await waitFor(() => expect(input).toHaveFocus())
      expect(screen.queryByRole('list', { name: 'Manage custom options' })).toBeNull()
      expect(chipsOf(view.container).map((chip) => chip.textContent)).toEqual(['Moscow', 'Petersburg'])
    })

    it('keeps disabled custom options in Manage options without allowing deletion', async () => {
      const disabledCustom: SelectOption = { value: 'blocked', label: 'Blocked city', custom: true, disabled: true }
      const onOptionsChange = vi.fn()
      const view = render(
        <MultiSelect options={[...options, disabledCustom]} editable onOptionsChange={onOptionsChange} />,
      )
      await focusEditable(view.container)
      fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
      const deleteButton = await screen.findByRole('button', { name: 'Delete option Blocked city' })
      expect(deleteButton).toBeDisabled()
      fireEvent.click(deleteButton)
      expect(onOptionsChange).not.toHaveBeenCalled()
      expect(screen.getByRole('listitem')).toHaveTextContent('Blocked city')
    })

    it('lets Tab pass through the below-placement input and clear button, and routes chip Tab to Edit options', async () => {
      const view = render(
        <MultiSelect
          options={[...options, { value: 'mine', label: 'Personal city', custom: true }]}
          defaultValue={['mine']}
          editable
          chipsPlacement="below"
          clearable
        />,
      )
      const input = await focusEditable(view.container)
      expect(tabKey(input)).toBe(true)
      const clear = view.container.querySelector<HTMLButtonElement>('[data-slot="multi-select-clear"]')!
      clear.focus()
      expect(tabKey(clear)).toBe(true)
      const remove = view.container.querySelector<HTMLButtonElement>('[data-slot="multi-select-remove"]')!
      remove.focus()
      expect(tabKey(remove)).toBe(false)
      expect(screen.getByRole('button', { name: 'Edit options' })).toHaveFocus()
    })

    it('hands forward Tab from Edit options across tails and from Done to the below tail', async () => {
      const scenarios = [
        { chipsPlacement: 'inline' as const, defaultValue: [] as string[], expected: 'input' as const },
        { chipsPlacement: 'inline' as const, defaultValue: ['msk'], expected: 'clear' as const },
        {
          chipsPlacement: 'below' as const,
          defaultValue: ['msk', 'spb', 'kzn'],
          expected: 'below-chip' as const,
        },
      ]
      for (const scenario of scenarios) {
        const onBlur = vi.fn()
        const view = render(
          <>
            <MultiSelect
              options={[...options, { value: 'mine', label: 'Personal city', custom: true }]}
              defaultValue={scenario.defaultValue}
              editable
              chipsPlacement={scenario.chipsPlacement}
              clearable
              onBlur={onBlur}
            />
            <button type="button" data-testid="next-control">
              Next
            </button>
          </>,
        )
        const input = await focusEditable(view.container)
        const next = screen.getByTestId('next-control')
        const edit = screen.getByRole('button', { name: 'Edit options' })
        edit.focus()
        const popup = popupOf('popover')
        expect(tabKey(edit)).toBe(true)
        expect(input).toHaveAttribute('aria-expanded', 'false')
        expect(popup).toHaveAttribute('inert')
        if (scenario.expected === 'input') expect(input).toHaveFocus()
        if (scenario.expected === 'clear') {
          expect(view.container.querySelector('[data-slot="multi-select-clear"]')).toHaveFocus()
        }
        if (scenario.expected === 'below-chip') {
          expect(screen.getByRole('button', { name: 'Remove Petersburg' })).toHaveFocus()
        }
        expect(onBlur).not.toHaveBeenCalled()
        next.focus()
        expect(onBlur).toHaveBeenCalledTimes(1)

        input.focus()
        await findListbox()
        expect(popupOf('popover')).not.toHaveAttribute('inert')

        if (scenario.expected === 'below-chip') {
          fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
          const done = await screen.findByRole('button', { name: 'Done' })
          done.focus()
          const donePopup = popupOf('popover')
          expect(tabKey(done)).toBe(true)
          expect(screen.getByRole('button', { name: 'Remove Petersburg' })).toHaveFocus()
          expect(screen.getByRole('button', { name: 'Remove Kazan' })).toBeDisabled()
          expect(input).toHaveAttribute('aria-expanded', 'false')
          expect(donePopup).toHaveAttribute('inert')
          expect(onBlur).toHaveBeenCalledTimes(1)
          next.focus()
          expect(onBlur).toHaveBeenCalledTimes(2)
        }
        view.unmount()
      }
    })

    it('hands Tab back to the parent Sheet without closing it', async () => {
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
      await screen.findByRole('button', { name: 'Edit options' })
      const edit = screen.getByRole('button', { name: 'Edit options' })
      const popup = popupOf('popover')
      expect(tabKey(edit)).toBe(true)
      expect(screen.getByRole('button', { name: 'Remove Personal city' })).toHaveFocus()
      expect(input).toHaveAttribute('aria-expanded', 'false')
      expect(popup).toHaveAttribute('inert')
      expect(screen.getByRole('dialog', { name: 'Preferences' })).toBeInTheDocument()
      expect(onBlur).not.toHaveBeenCalled()
      next.focus()
      expect(next).toHaveFocus()
      expect(onBlur).toHaveBeenCalledTimes(1)
      expect(screen.getByRole('dialog', { name: 'Preferences' })).toBeInTheDocument()
    })

    it('renders below chips with a summary and a full-width editable input', () => {
      const view = render(
        <Field label="Cities" description="Choose destinations" error="Required" orientation="horizontal">
          <MultiSelect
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
      expect(row).toHaveClass(
        'flex-wrap',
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
        <MultiSelect options={options} defaultValue={['msk']} editable chipsPlacement="below" placeholder="Pick" />,
      )
      const input = editableInputOf(editable.container)
      expect(input).toHaveAttribute('placeholder', 'Pick')
      expect(input).toHaveClass('w-full')
      expect(editable.container.querySelector('[data-slot="multi-select-summary"]')).toBeNull()
      expect(editable.container.querySelector('[data-slot="multi-select-chips-below"]')).toBeInTheDocument()
      editable.unmount()

      const customSummary = render(
        <MultiSelect
          options={options}
          defaultValue={['msk', 'spb', 'ekb']}
          chipsPlacement="below"
          renderSummary={(count) => <span data-testid="summary">{count} destinations</span>}
        />,
      )
      expect(screen.getByTestId('summary')).toHaveTextContent('3 destinations')
      customSummary.unmount()

      const empty = render(<MultiSelect options={options} chipsPlacement="below" placeholder="Choose cities" />)
      expect(triggerOf(empty.container)).toHaveTextContent('Choose cities')
      expect(empty.container.querySelector('[data-slot="multi-select-chips-below"]')).toBeNull()

      const clearable = render(
        <MultiSelect options={options} defaultValue={['msk', 'kzn']} chipsPlacement="below" clearable />,
      )
      fireEvent.click(clearable.container.querySelector('[data-slot="multi-select-clear"]') as HTMLElement)
      expect(chipsOf(clearable.container).map((chip) => chip.textContent)).toEqual(['Kazan'])
      expect(triggerOf(clearable.container)).toHaveTextContent('1 selected')
    })

    it('keeps local created options across prop identity and lets an external colliding value win', async () => {
      const view = render(<MultiSelect options={options} editable />)
      const input = await focusEditable(view.container)
      fireEvent.change(input, { target: { value: 'New City' } })
      fireEvent.keyDown(input, { key: 'Enter' })
      expect(screen.getByRole('option', { name: 'New City' })).toBeInTheDocument()

      view.rerender(<MultiSelect options={options.map((option) => ({ ...option }))} editable />)
      expect(screen.getByRole('option', { name: 'New City' })).toBeInTheDocument()

      const externalOptions = [...options, { value: 'New City', label: 'External city' }]
      view.rerender(<MultiSelect options={externalOptions} editable />)
      expect(screen.getByRole('option', { name: 'External city' })).toBeInTheDocument()
      expect(document.querySelectorAll('[data-slot="multi-select-option"]')).toHaveLength(5)
    })

    it('shows the recreated label after deleting and creating a custom option with the same local value', async () => {
      const createOption = vi.fn((input: string) => ({ value: 'id', label: input }))
      const view = render(<MultiSelect options={options} editable createOption={createOption} />)
      const input = await focusEditable(view.container)

      fireEvent.change(input, { target: { value: 'Alpha' } })
      fireEvent.keyDown(input, { key: 'Enter' })
      await waitFor(() => expect(chipsOf(view.container).map((chip) => chip.textContent)).toEqual(['Alpha']))

      fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
      fireEvent.click(await screen.findByRole('button', { name: 'Delete option Alpha' }))
      await waitFor(() => expect(chipsOf(view.container)).toHaveLength(0))
      await findListbox()

      fireEvent.change(input, { target: { value: 'Beta' } })
      fireEvent.keyDown(input, { key: 'Enter' })
      await waitFor(() => expect(chipsOf(view.container).map((chip) => chip.textContent)).toEqual(['Beta']))
      expect(createOption.mock.calls.map(([query]) => query)).toEqual(['Alpha', 'Beta'])
      expect(await screen.findAllByRole('option', { name: 'Beta' })).toHaveLength(1)
      expect(screen.queryByRole('option', { name: 'Alpha' })).toBeNull()
    })

    it('keeps the first option for duplicate values and bounds value reads for large option lists', () => {
      const onValueChange = vi.fn()
      const duplicate = render(
        <MultiSelect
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

    it('submits committed values in order and excludes drafts and disabled controls', () => {
      const editable = render(
        <form>
          <MultiSelect
            options={options}
            name="cities"
            value={['spb']}
            editable
            searchValue="draft query"
            onSearchChange={() => undefined}
          />
        </form>,
      )
      const draftInput = editableInputOf(editable.container)
      expect(draftInput).toHaveValue('draft query')
      expect(draftInput).not.toHaveAttribute('name')
      expect(new FormData(editable.container.querySelector('form') as HTMLFormElement).getAll('cities')).toEqual([
        'spb',
      ])
      editable.unmount()

      const view = render(
        <form>
          <MultiSelect options={options} name="cities" value={['spb', 'msk']} />
        </form>,
      )
      const form = view.container.querySelector('form') as HTMLFormElement
      const inputs = [
        ...form.querySelectorAll<HTMLInputElement>('input[type="hidden"][data-slot="multi-select-value"]'),
      ]
      expect(inputs.map((input) => input.name)).toEqual(['cities', 'cities'])
      expect(inputs.map((input) => input.value)).toEqual(['spb', 'msk'])
      expect(inputs.some((input) => input.hasAttribute('required') || input.hasAttribute('pattern'))).toBe(false)
      expect(new FormData(form).getAll('cities')).toEqual(['spb', 'msk'])
      view.rerender(
        <form>
          <MultiSelect options={options} name="cities" value={[]} />
        </form>,
      )
      expect(new FormData(form).getAll('cities')).toEqual([])
      view.rerender(
        <form>
          <MultiSelect options={options} name="cities" value={['msk']} disabled />
        </form>,
      )
      expect(view.container.querySelectorAll('input[type="hidden"]')).toHaveLength(0)
      view.rerender(<MultiSelect options={options} value={['msk']} />)
      expect(view.container.querySelectorAll('input[type="hidden"]')).toHaveLength(0)
    })

    it('keeps deterministic field padding with before/after and clear control at each size', () => {
      for (const size of ['sm', 'md', 'lg'] as const) {
        const pad = `var(--minis-padding-control-${size})`
        const icon = `var(--minis-size-icon-${size})`
        const gap = `var(--minis-gap-control-${size})`
        const plain = render(<MultiSelect options={options} size={size} />)
        expect(fieldOf(plain.container)).toHaveClass(`min-h-control-${size}`, `pe-[calc(${pad}+${icon}+${gap})]`)
        plain.unmount()

        const adorned = render(
          <MultiSelect options={options} size={size} clearable defaultValue={[]} before="Pin" after="More" />,
        )
        expect(fieldOf(adorned.container)).toHaveClass(
          `ps-[calc(${pad}+${icon}+${gap})]`,
          `pe-[calc(${pad}+${icon}+${icon}+${gap}+${gap})]`,
        )
        adorned.unmount()

        const cleared = render(
          <MultiSelect options={options} size={size} clearable defaultValue={['msk']} before="Pin" after="More" />,
        )
        expect(fieldOf(cleared.container)).toHaveClass(
          `pe-[calc(${pad}+${icon}+var(--minis-size-control-sm)+${icon}+${gap}+${gap}+${gap})]`,
        )
        cleared.unmount()
      }
    })
  })
})

// Type-level checks live at module scope: packages/minis/tsconfig.json includes tests.
const buttonRef = (node: HTMLButtonElement | null) => void node
const inputRef = (node: HTMLInputElement | null) => void node
const buttonProps: MultiSelectProps = {
  options,
  ref: buttonRef,
  onClick: (event) => void (event.currentTarget satisfies HTMLButtonElement),
}
const inputProps: MultiSelectProps = {
  options,
  editable: true,
  ref: inputRef,
  onClick: (event) => void (event.currentTarget satisfies HTMLInputElement),
  createOption: (input) => ({ value: `city:${input}`, label: input }),
}
void buttonProps
void inputProps

// @ts-expect-error editable MultiSelect forwards its ref to an HTMLInputElement
const wrongRefProps: MultiSelectProps = { options, editable: true, ref: buttonRef }
void wrongRefProps

// @ts-expect-error createOption is available only in editable mode
const wrongCreateProps: MultiSelectProps = {
  options,
  createOption: (input: string) => ({ value: input, label: input }),
}
void wrongCreateProps
