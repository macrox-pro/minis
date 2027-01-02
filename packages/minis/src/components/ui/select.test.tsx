import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { renderWithHostBack } from '../../testing/host-back'
import { stubMatchMedia } from '../../testing/media'
import { findListbox, findPopup, findSearchInput, popupOf, tabKey } from '../../testing/select-control'
import { Field } from './field'
import { Select } from './select'
import { Sheet } from './sheet'
import type { SelectOption, SelectProps } from './select'

const options: SelectOption[] = [
  { value: 'msk', label: 'Moscow', description: 'Capital' },
  { value: 'spb', label: 'Petersburg' },
  { value: 'kzn', label: 'Kazan', disabled: true },
  { value: 'ekb', label: 'Yekaterinburg' },
]

function triggerOf(container: HTMLElement): HTMLButtonElement {
  const trigger = container.querySelector<HTMLButtonElement>('[data-slot="select"]')
  expect(trigger, 'select trigger should render').not.toBeNull()
  return trigger as HTMLButtonElement
}

function inputOf(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>('[data-slot="select"]')
  expect(input, 'select input should render').not.toBeNull()
  return input as HTMLInputElement
}

function listboxOf(): HTMLElement {
  const node = document.querySelector<HTMLElement>('[data-slot="select-listbox"]')
  expect(node, 'listbox should render').not.toBeNull()
  return node as HTMLElement
}

function activeOption(): HTMLElement | null {
  const search =
    document.querySelector<HTMLElement>('[data-slot="select-search"]') ??
    document.querySelector<HTMLElement>('[data-slot="select"]')
  const listbox = document.querySelector<HTMLElement>('[data-slot="select-listbox"]')
  const id = search?.getAttribute('aria-activedescendant') ?? listbox?.getAttribute('aria-activedescendant')
  return id ? document.getElementById(id) : null
}

async function openListbox(container: HTMLElement): Promise<HTMLElement> {
  fireEvent.click(triggerOf(container))
  const listbox = await findListbox()
  await waitFor(() => expect(listbox).toHaveFocus())
  await act(async () => {})
  return listbox
}

async function focusEditable(container: HTMLElement): Promise<HTMLInputElement> {
  const input = inputOf(container)
  input.focus()
  await findListbox()
  return input
}

async function findAnchoredPopup(slot: 'popover' | 'sheet'): Promise<HTMLElement> {
  const popup = await waitFor(() => popupOf(slot))
  await act(async () => {})
  return popup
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

describe('Select', () => {
  it('forwards caller motion durations to its portaled option popup', async () => {
    render(<Select defaultOpen aria-label="City" options={options} motion={{ enter: 0, exit: 430 }} />)
    const popup = await screen.findByRole('dialog')
    await act(async () => {})
    expect(popup.style.getPropertyValue('--minis-float-in-duration')).toBe('0ms')
    expect(popup.style.getPropertyValue('--minis-float-out-duration')).toBe('430ms')
    expect(popup.querySelector('[data-slot="select-listbox"]')).toBeInTheDocument()
  })

  it('uses localized popup names, search labels and placeholders', async () => {
    render(
      <Select
        options={options}
        searchable
        defaultOpen
        labels={{
          dialogTitle: 'Choose a city',
          listbox: 'City choices',
          search: 'Find cities',
          searchPlaceholder: 'Filter city names',
        }}
      />,
    )

    const dialog = await screen.findByRole('dialog', { name: 'Choose a city' })
    expect(screen.getByRole('listbox', { name: 'City choices' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Find cities' })).toHaveAttribute('placeholder', 'Filter city names')
    expect(dialog).toBeInTheDocument()
  })

  it('uses localized editable creation and option-management labels', async () => {
    render(
      <Select
        options={[{ value: 'saved', label: 'Saved city', custom: true }]}
        editable
        defaultOpen
        aria-label="City"
        labels={{
          dialogTitle: 'City editor',
          listbox: 'City choices',
          manageTitle: 'Manage saved cities',
          done: 'Finish editing',
          editOptions: 'Edit saved cities',
          getCreateLabel: (query) => `Add city ${query}`,
          getDeleteLabel: (label) => `Discard ${label}`,
        }}
      />,
    )

    const input = screen.getByRole('combobox', { name: 'City' })
    await screen.findByLabelText('City editor')
    fireEvent.change(input, { target: { value: 'New city' } })
    expect(await screen.findByRole('option', { name: 'Add city New city' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Edit saved cities' }))
    expect(screen.getByText('Manage saved cities')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Discard Saved city' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Finish editing' })).toBeInTheDocument()
  })

  it('keeps editable active descendants mounted through server rendering and hydration', async () => {
    const many: SelectOption[] = Array.from({ length: 80 }, (_, index) => ({
      value: `option-${index + 1}`,
      label: `Option ${index + 1}`,
    }))
    const element = <Select aria-label="City" options={many} defaultValue="option-80" editable defaultOpen />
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
      const input = container.querySelector<HTMLInputElement>('[data-slot="select"]')!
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

  describe('trigger and value', () => {
    it('keeps trigger ARIA, slots, ref and focus across decoration changes', () => {
      const ref = { current: null as HTMLButtonElement | null }
      const control = (decorations: { before?: string; after?: string }) => (
        <Select ref={ref} aria-label="City" options={options} placeholder="Choose a city" {...decorations} />
      )
      const view = render(control({ before: 'Pin', after: 'More' }))
      const trigger = triggerOf(view.container)
      expect(trigger.tagName).toBe('BUTTON')
      expect(trigger).toHaveAttribute('type', 'button')
      expect(trigger).toHaveAttribute('aria-label', 'City')
      expect(trigger).toHaveAttribute('aria-haspopup', 'listbox')
      expect(trigger).toHaveAttribute('aria-expanded', 'false')
      expect(trigger).not.toHaveAttribute('role')
      expect(trigger.getAttribute('aria-controls')).toMatch(/-listbox$/)
      expect(view.container.querySelector('[data-slot="select-field"]')).not.toBeNull()
      expect(view.container.querySelector('[data-slot="select-before"]')).toHaveTextContent('Pin')
      const after = view.container.querySelector('[data-slot="select-after"]')
      expect(after).toHaveTextContent('More')
      expect(after?.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
      expect(ref.current).toBe(trigger)

      trigger.focus()
      view.rerender(control({ before: 'Pin' }))
      expect(triggerOf(view.container)).toBe(trigger)
      expect(trigger).toHaveFocus()
      view.rerender(control({}))
      expect(triggerOf(view.container)).toBe(trigger)
      expect(trigger).toHaveFocus()
    })

    it('renders controlled and uncontrolled values, raw fallback and option content', async () => {
      const onValueChange = vi.fn()
      const optionsWithIcon = [{ ...options[0]!, icon: <svg data-testid="city-icon" /> }, ...options.slice(1)]
      const uncontrolled = render(<Select options={optionsWithIcon} defaultValue="msk" onValueChange={onValueChange} />)
      expect(triggerOf(uncontrolled.container)).toHaveTextContent('Moscow')
      expect(uncontrolled.container.querySelector('[data-slot="select-value-icon"] svg')).not.toBeNull()
      expect(uncontrolled.container.querySelector('[role="combobox"]')).toBeNull()

      await openListbox(uncontrolled.container)
      const selected = document.querySelector('[data-slot="select-option"][aria-selected="true"]') as HTMLElement
      expect(selected.querySelector('[data-slot="select-option-icon"] svg')).not.toBeNull()
      expect(selected.querySelector('[data-slot="select-option-description"]')).toHaveTextContent('Capital')
      expect(selected.querySelector('[data-slot="select-option-check"] svg')).not.toBeNull()
      fireEvent.click(selected)
      expect(onValueChange).not.toHaveBeenCalled()
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      uncontrolled.unmount()

      const view = render(<Select options={options} value="msk" onValueChange={onValueChange} />)
      const trigger = triggerOf(view.container)
      expect(trigger).toHaveTextContent('Moscow')
      view.rerender(<Select options={options} value={null} onValueChange={onValueChange} />)
      expect(trigger).toHaveTextContent('')
      view.rerender(<Select options={options} value="unknown" onValueChange={onValueChange} />)
      expect(view.container.querySelector('[data-slot="select-raw-value"]')).toHaveTextContent('unknown')
    })

    it('renders placeholder, renderValue and renderOption with state arguments', async () => {
      const renderValue = (option: SelectOption) => <span data-testid="custom-value">Custom {option.label}</span>
      const view = render(<Select options={options} placeholder="Pick one" renderValue={renderValue} />)
      expect(screen.queryByTestId('custom-value')).toBeNull()
      expect(view.container.querySelector('[data-slot="select-placeholder"]')).toHaveTextContent('Pick one')

      view.rerender(
        <Select
          options={options}
          value="msk"
          renderValue={renderValue}
          renderOption={(option, state) => (
            <span data-testid={`option-${option.value}`}>
              {option.label} {String(state.selected)} {String(state.active)} {String(state.disabled)}
            </span>
          )}
        />,
      )
      expect(screen.getByTestId('custom-value')).toHaveTextContent('Custom Moscow')
      fireEvent.click(triggerOf(view.container))
      const option = await screen.findByTestId('option-msk')
      await act(async () => {})
      expect(option).toHaveTextContent('Moscow true true false')
      expect(document.querySelector('[data-slot="select-option-icon"]')).toBeNull()
    })

    it('wires Field label, description and invalid state to the trigger', () => {
      const view = render(
        <Field label="City" description="Shipping destination" error="Required">
          <Select options={options} />
        </Field>,
      )
      const trigger = triggerOf(view.container)
      const label = view.container.querySelector('label') as HTMLLabelElement
      expect(label.htmlFor).toBe(trigger.id)
      expect(trigger).toHaveAttribute('aria-invalid', 'true')
      const describedBy = trigger.getAttribute('aria-describedby') ?? ''
      expect(describedBy).toContain(view.container.querySelector('[data-slot="field-description"]')!.id)
      expect(describedBy).toContain(view.container.querySelector('[data-slot="field-error"]')!.id)
    })
  })

  describe('popup, focus and keyboard', () => {
    it('opens a Popover at or above md and a modal Sheet below md with focus handling', async () => {
      for (const wide of [true, false]) {
        stubMatchMedia({ md: wide, reducedMotion: false })
        const onOpenChange = vi.fn()
        const view = render(<Select options={options} onOpenChange={onOpenChange} />)
        const trigger = triggerOf(view.container)
        const listbox = await openListbox(view.container)
        const popup = popupOf(wide ? 'popover' : 'sheet')
        expect(popup).toHaveAttribute('role', 'dialog')
        if (wide) {
          expect(popup).not.toHaveAttribute('aria-modal', 'true')
        } else {
          expect(popup).toHaveAttribute('aria-modal', 'true')
          fireEvent.keyDown(listbox, { key: 'Tab' })
          expect(popup.contains(document.activeElement) || document.activeElement === popup).toBe(true)
        }
        expect(trigger).toHaveAttribute('aria-expanded', 'true')
        expect(listbox).toHaveAttribute('role', 'listbox')
        expect(listbox).toHaveAttribute('tabindex', '-1')
        expect(listbox).not.toHaveAttribute('aria-multiselectable')
        expect(onOpenChange).toHaveBeenCalledWith(true)
        expect(activeOption()).toHaveAttribute('role', 'option')
        view.unmount()
      }
    })

    it('moves the active option with Arrow/Home/End/Enter, skipping disabled options and wrapping', async () => {
      const onValueChange = vi.fn()
      const view = render(<Select options={options} onValueChange={onValueChange} />)
      const listbox = await openListbox(view.container)
      expect(activeOption()).toHaveTextContent('Moscow')
      for (const [key, option] of [
        ['ArrowDown', 'Petersburg'],
        ['ArrowDown', 'Yekaterinburg'],
        ['ArrowDown', 'Moscow'],
        ['ArrowUp', 'Yekaterinburg'],
        ['Home', 'Moscow'],
        ['End', 'Yekaterinburg'],
      ] as const) {
        fireEvent.keyDown(listbox, { key })
        expect(activeOption()).toHaveTextContent(option)
      }
      fireEvent.keyDown(listbox, { key: 'Enter' })
      expect(onValueChange).toHaveBeenCalledWith('ekb')
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      await waitFor(() => expect(triggerOf(view.container)).toHaveFocus())
    })

    it('keeps selected disabled options unavailable while exposing their selected state', async () => {
      const view = render(<Select options={options} defaultValue="kzn" defaultOpen />)
      await findAnchoredPopup('popover')
      const disabled = listboxOf().querySelector<HTMLElement>('[data-slot="select-option"][aria-disabled="true"]')!

      expect(disabled).toHaveAttribute('data-disabled', 'true')
      expect(disabled).toHaveClass('text-muted-foreground')
      expect(disabled).toHaveAttribute('aria-selected', 'true')
      expect(disabled.querySelector('[data-slot="select-option-check"]')).not.toBeNull()
      expect(activeOption()).not.toBe(disabled)
      expect(disabled).toHaveAttribute('aria-posinset', '3')
      expect(disabled).toHaveAttribute('aria-setsize', '4')
      view.unmount()
    })

    it('virtualizes long lists and keeps distant active rows mounted for keyboard navigation', async () => {
      const many: SelectOption[] = Array.from({ length: 5_000 }, (_, index) => ({
        value: `option-${index + 1}`,
        label: `Option ${index + 1}`,
      }))
      const view = render(<Select options={many} defaultValue="option-5000" defaultOpen />)
      await findAnchoredPopup('popover')
      const listbox = listboxOf()

      await waitFor(() => expect(activeOption()).toHaveAttribute('aria-posinset', '5000'))
      expect(activeOption()).toHaveAttribute('aria-setsize', '5000')
      expect(listbox.querySelectorAll('[data-slot="select-option"]').length).toBeLessThan(30)

      fireEvent.keyDown(listbox, { key: 'Home' })
      await waitFor(() => expect(activeOption()).toHaveAttribute('aria-posinset', '1'))
      expect(listbox.querySelectorAll('[data-slot="select-option"]').length).toBeLessThan(30)
      view.unmount()

      const unvirtualized = render(<Select options={many.slice(0, 55)} defaultOpen virtual={false} />)
      await findAnchoredPopup('popover')
      expect(listboxOf().querySelectorAll('[data-slot="select-option"]')).toHaveLength(55)
      unvirtualized.unmount()
    })

    it('selects with pointer click and Space, ignores disabled options and closes single select', async () => {
      const onValueChange = vi.fn()
      const view = render(<Select options={options} onValueChange={onValueChange} />)
      const trigger = triggerOf(view.container)
      await openListbox(view.container)
      const disabled = document.querySelector('[data-slot="select-option"][aria-disabled="true"]') as HTMLElement
      expect(disabled).toHaveTextContent('Kazan')
      fireEvent.click(disabled)
      expect(onValueChange).not.toHaveBeenCalled()
      fireEvent.click(screen.getByText('Moscow'))
      expect(onValueChange).toHaveBeenCalledWith('msk')
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      await waitFor(() => expect(trigger).toHaveFocus())

      const listbox = await openListbox(view.container)
      fireEvent.keyDown(listbox, { key: 'ArrowDown' })
      fireEvent.keyDown(listbox, { key: ' ' })
      expect(onValueChange).toHaveBeenLastCalledWith('spb')
    })

    it('runs typeahead over labels without selecting until Enter', async () => {
      const onValueChange = vi.fn()
      const view = render(<Select options={options} onValueChange={onValueChange} />)
      const listbox = await openListbox(view.container)
      fireEvent.keyDown(listbox, { key: 'p' })
      expect(activeOption()).toHaveTextContent('Petersburg')
      fireEvent.keyDown(listbox, { key: 'y' })
      expect(activeOption()).toHaveTextContent('Yekaterinburg')
      expect(onValueChange).not.toHaveBeenCalled()
      fireEvent.keyDown(listbox, { key: 'Enter' })
      expect(onValueChange).toHaveBeenCalledWith('ekb')
    })

    it('focuses search and resets only uncontrolled queries on close', async () => {
      const onSearchChange = vi.fn()
      const view = render(<Select options={options} searchable onSearchChange={onSearchChange} />)
      const trigger = triggerOf(view.container)
      fireEvent.click(trigger)
      const input = await findSearchInput()
      await waitFor(() => expect(input).toHaveFocus())
      expect(input).toHaveAttribute('role', 'combobox')
      expect(input).toHaveAttribute('aria-autocomplete', 'list')
      expect(input).toHaveAttribute('aria-expanded', 'true')
      const listbox = listboxOf()
      expect(input).toHaveAttribute('aria-controls', listbox.id)
      expect(listbox).not.toHaveAttribute('aria-activedescendant')
      expect(activeOption()).toBe(document.querySelector('[data-slot="select-option"]'))

      fireEvent.change(input, { target: { value: 'pe' } })
      expect(onSearchChange).toHaveBeenCalledWith('pe')
      expect(input).toHaveValue('pe')
      const visible = [...document.querySelectorAll('[data-slot="select-option"]')]
      expect(visible).toHaveLength(1)
      expect(visible[0]).toHaveTextContent('Petersburg')
      expect(input.getAttribute('aria-activedescendant')).toBe(visible[0]?.id)

      fireEvent.change(input, { target: { value: 'zzz' } })
      expect(document.querySelector('[data-slot="select-empty"]')).toHaveTextContent('No options')
      expect(input).not.toHaveAttribute('aria-activedescendant')

      fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      expect(onSearchChange).toHaveBeenLastCalledWith('zzz')

      fireEvent.click(trigger)
      const reopened = await findSearchInput()
      expect(reopened).toHaveValue('')
      expect(document.querySelectorAll('[data-slot="select-option"]')).toHaveLength(4)
      view.unmount()

      const controlledSearchChange = vi.fn()
      const controlled = render(
        <Select options={options} searchable searchValue="peters" onSearchChange={controlledSearchChange} />,
      )
      fireEvent.click(triggerOf(controlled.container))
      const controlledInput = await findSearchInput()
      fireEvent.change(controlledInput, { target: { value: 'msk' } })
      expect(controlledSearchChange).toHaveBeenCalledWith('msk')
      expect(controlledInput).toHaveValue('peters')
      expect(document.querySelectorAll('[data-slot="select-option"]')).toHaveLength(1)
      fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      expect(controlledSearchChange).toHaveBeenLastCalledWith('msk')
    })

    it('uses custom filterOption, empty content and Enter from the search input', async () => {
      const onValueChange = vi.fn()
      const filterOption = vi.fn((option: SelectOption, query: string) => option.value.startsWith(query))
      const view = render(
        <Select
          options={options}
          searchable
          defaultValue="msk"
          filterOption={filterOption}
          empty={<span data-testid="empty">Nothing here</span>}
          onValueChange={onValueChange}
        />,
      )
      fireEvent.click(triggerOf(view.container))
      const input = await findSearchInput()
      fireEvent.change(input, { target: { value: 'ek' } })
      expect(filterOption).toHaveBeenCalledWith(expect.objectContaining({ value: 'ekb' }), 'ek')
      expect(document.querySelectorAll('[data-slot="select-option"]')).toHaveLength(1)
      fireEvent.keyDown(input, { key: 'Enter' })
      expect(onValueChange).toHaveBeenCalledWith('ekb')

      fireEvent.click(triggerOf(view.container))
      fireEvent.change(await findSearchInput(), { target: { value: 'nothing' } })
      expect(screen.getByTestId('empty')).toHaveTextContent('Nothing here')
    })

    it('closes on Escape and outside press with focus return and host Back', async () => {
      for (const wide of [true, false]) {
        stubMatchMedia({ md: wide, reducedMotion: false })
        const { view, counts, connect } = renderWithHostBack(<Select options={options} />)
        await connect()
        fireEvent.click(triggerOf(view.container))
        const slot = wide ? 'popover' : 'sheet'
        const popup = await findPopup(slot)
        expect(popup).toBeInTheDocument()
        expect(counts.acquisitions).toBe(1)
        fireEvent.click(await screen.findByTestId('host-back'))
        await waitFor(() => expect(document.querySelector(`[data-slot="${slot}"]`)).toBeNull())
        expect(counts.releases).toBe(1)
        await waitFor(() => expect(triggerOf(view.container)).toHaveFocus())
        view.unmount()
      }

      stubMatchMedia({ md: true, reducedMotion: false })
      const view = render(<Select options={options} />)
      const trigger = triggerOf(view.container)
      fireEvent.click(trigger)
      await findPopup('popover')
      fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      await waitFor(() => expect(trigger).toHaveFocus())

      const outsideValueChange = vi.fn()
      const outsideView = render(<Select options={options} defaultValue="msk" onValueChange={outsideValueChange} />)
      const outsideTrigger = triggerOf(outsideView.container)
      fireEvent.click(outsideTrigger)
      await findPopup('popover')
      fireEvent.pointerDown(document.body)
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      await waitFor(() => expect(outsideTrigger).toHaveFocus())
      expect(outsideValueChange).not.toHaveBeenCalled()
      expect(outsideTrigger).toHaveTextContent('Moscow')
    })

    it('keeps editable input focus and renders a non-dialog popover at both widths', async () => {
      for (const wide of [true, false]) {
        stubMatchMedia({ md: wide, reducedMotion: false })
        const onValueChange = vi.fn()
        const view = render(<Select options={options} defaultValue="msk" editable onValueChange={onValueChange} />)
        const input = inputOf(view.container)
        input.focus()
        const popover = await findAnchoredPopup('popover')
        await waitFor(() => expect(input).toHaveFocus())
        expect(popover).not.toHaveAttribute('role', 'dialog')
        expect(document.querySelector('[data-slot="sheet"]')).toBeNull()

        fireEvent.change(input, { target: { value: 'pe' } })
        expect(document.querySelectorAll('[data-slot="select-option"]')).toHaveLength(1)
        expect(activeOption()).toHaveTextContent('Petersburg')
        expect(onValueChange).not.toHaveBeenCalled()
        expect(input).toHaveFocus()
        view.unmount()
      }
    })

    it('commits selection with focus return and closes on backdrop press without value changes on the mobile Sheet', async () => {
      stubMatchMedia({ md: false, reducedMotion: false })
      const onValueChange = vi.fn()
      const view = render(<Select options={options} onValueChange={onValueChange} />)
      const trigger = triggerOf(view.container)
      await openListbox(view.container)
      expect(popupOf('sheet')).toBeInTheDocument()
      fireEvent.click(screen.getByRole('option', { name: 'Petersburg' }))
      expect(onValueChange).toHaveBeenLastCalledWith('spb')
      await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
      await waitFor(() => expect(trigger).toHaveFocus())

      fireEvent.click(trigger)
      await findPopup('sheet')
      fireEvent.mouseDown(document.querySelector('[data-slot="sheet-backdrop"]') as HTMLElement)
      await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
      await waitFor(() => expect(trigger).toHaveFocus())
      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(trigger).toHaveTextContent('Petersburg')
    })

    it('honors controlled open state, toggles at both widths and respects caller click cancellation', async () => {
      const onOpenChange = vi.fn()
      const view = render(<Select options={options} open={false} onOpenChange={onOpenChange} />)
      fireEvent.click(triggerOf(view.container))
      expect(onOpenChange).toHaveBeenCalledWith(true)
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()
      view.rerender(<Select options={options} open onOpenChange={onOpenChange} />)
      await findPopup('popover')
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(onOpenChange).toHaveBeenCalledWith(false)
      expect(document.querySelector('[data-slot="popover"]')).not.toBeNull()
      view.rerender(<Select options={options} open={false} onOpenChange={onOpenChange} />)
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())

      const blocked = render(<Select options={options} onClick={(e) => e.preventDefault()} />)
      fireEvent.click(triggerOf(blocked.container))
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      blocked.unmount()

      const defaultOpen = render(<Select options={options} defaultOpen />)
      await findPopup('popover')
      defaultOpen.unmount()

      for (const wide of [true, false]) {
        stubMatchMedia({ md: wide, reducedMotion: false })
        const onValueChange = vi.fn()
        const toggled = render(<Select options={options} defaultValue="msk" onValueChange={onValueChange} />)
        const trigger = triggerOf(toggled.container)
        const slot = wide ? 'popover' : 'sheet'
        await openListbox(toggled.container)
        fireEvent.click(trigger)
        await waitFor(() => expect(document.querySelector(`[data-slot="${slot}"]`)).toBeNull())
        expect(onValueChange).not.toHaveBeenCalled()
        expect(trigger).toHaveTextContent('Moscow')
        await waitFor(() => expect(trigger).toHaveFocus())
        toggled.unmount()
      }
    })

    it('falls back to the Sheet when matchMedia is unavailable and swaps branches when the breakpoint crosses', async () => {
      vi.stubGlobal('matchMedia', undefined)
      const view = render(<Select options={options} />)
      fireEvent.click(triggerOf(view.container))
      await findPopup('sheet')
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()
      fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
      view.unmount()

      const media = stubMatchMedia({ md: true, reducedMotion: false })
      render(<Select options={options} defaultOpen />)
      await findPopup('popover')
      act(() => media.set({ md: false }))
      await waitFor(() => expect(popupOf('sheet')).toBeInTheDocument())
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    })
  })

  describe('editable options and forms', () => {
    it('publishes only mounted active rows while filtering, reopening and rendering without virtualization', async () => {
      const view = render(<Select options={options} editable virtual={false} />)
      const input = await focusEditable(view.container)
      const first = await mountedActiveOption(input)

      fireEvent.keyDown(input, { key: 'ArrowDown' })
      const next = await mountedActiveOption(input)
      expect(next).not.toBe(first)

      fireEvent.change(input, { target: { value: 'Petersburg' } })
      expect(await mountedActiveOption(input)).toHaveTextContent('Petersburg')

      fireEvent.change(input, { target: { value: 'no matching city' } })
      expect(await mountedActiveOption(input)).toHaveAttribute('data-slot', 'select-create-option')

      view.rerender(<Select options={[]} editable virtual={false} />)
      fireEvent.change(input, { target: { value: '' } })
      await waitFor(() => expect(input).not.toHaveAttribute('aria-activedescendant'))
      expect(document.querySelector('[data-slot="select-empty"]')).toBeInTheDocument()

      fireEvent.keyDown(input, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      expect(input).not.toHaveAttribute('aria-activedescendant')
      view.rerender(<Select options={options} editable virtual={false} />)
      fireEvent.change(input, { target: { value: 'Petersburg' } })
      await findAnchoredPopup('popover')
      expect(await mountedActiveOption(input)).toHaveTextContent('Petersburg')
    })

    it('points the editable active descendant at a mounted Create row', async () => {
      const view = render(
        <Select options={options} editable createOption={(query) => ({ value: query, label: query })} />,
      )
      const input = await focusEditable(view.container)
      fireEvent.change(input, { target: { value: 'New place' } })
      const active = await mountedActiveOption(input)
      expect(active).toHaveAttribute('data-slot', 'select-create-option')
      expect(active).toHaveTextContent('Create New place')
    })

    it('seeds and text-selects the committed label and restores it on Escape', async () => {
      stubMatchMedia({ md: false, reducedMotion: false })
      const onBlur = vi.fn()
      const onSearchChange = vi.fn()
      const view = render(
        <Field label="City" description="Shipping destination" error="Required">
          <Select options={options} defaultValue="msk" editable onBlur={onBlur} onSearchChange={onSearchChange} />
        </Field>,
      )
      const input = inputOf(view.container)
      const label = view.container.querySelector('label') as HTMLLabelElement
      expect(label.htmlFor).toBe(input.id)
      expect(input).toHaveAttribute('role', 'combobox')
      expect(input).toHaveAttribute('aria-autocomplete', 'list')
      expect(input).toHaveAttribute('aria-haspopup', 'listbox')
      expect(input).toHaveAttribute('aria-invalid', 'true')
      expect(input.getAttribute('aria-describedby')).toContain(
        view.container.querySelector('[data-slot="field-description"]')!.id,
      )
      expect(input.getAttribute('aria-describedby')).toContain(
        view.container.querySelector('[data-slot="field-error"]')!.id,
      )

      input.focus()
      await findAnchoredPopup('popover')
      await waitFor(() => expect(input).toHaveFocus())
      expect(input).toHaveValue('Moscow')
      expect(input.selectionStart).toBe(0)
      expect(input.selectionEnd).toBe('Moscow'.length)
      expect(input.getAttribute('aria-controls')).toBe(listboxOf().id)
      expect(input.getAttribute('aria-activedescendant')).toBe(activeOption()?.id)

      fireEvent.change(input, { target: { value: 'Petersburg' } })
      expect(onSearchChange).toHaveBeenCalledWith('Petersburg')
      expect(input).toHaveValue('Petersburg')
      fireEvent.keyDown(input, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      expect(input).toHaveValue('Moscow')
      expect(input).toHaveFocus()
      expect(onBlur).not.toHaveBeenCalled()
    })

    it('reopens a closed editable popup with the exact draft and keeps the committed form value', async () => {
      const onValueChange = vi.fn()
      const view = render(
        <form>
          <Select options={options} defaultValue="msk" name="city" editable onValueChange={onValueChange} />
        </form>,
      )
      const input = await focusEditable(view.container)

      fireEvent.keyDown(input, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      expect(input).toHaveValue('Moscow')

      fireEvent.change(input, { target: { value: '' } })
      await findAnchoredPopup('popover')
      expect(input).toHaveValue('')
      expect(onValueChange).not.toHaveBeenCalled()
      expect(new FormData(view.container.querySelector('form')!).get('city')).toBe('msk')
    })

    it('repeats open requests when a controlled closed popup refuses editable drafts', () => {
      const onOpenChange = vi.fn()
      const onSearchChange = vi.fn()
      const onValueChange = vi.fn()
      const view = render(
        <form>
          <Select
            options={options}
            value="msk"
            name="city"
            open={false}
            editable
            onOpenChange={onOpenChange}
            onSearchChange={onSearchChange}
            onValueChange={onValueChange}
          />
        </form>,
      )
      const input = inputOf(view.container)
      input.focus()
      fireEvent.change(input, { target: { value: 'Petersburg' } })
      fireEvent.change(input, { target: { value: '' } })

      expect(onOpenChange.mock.calls.map(([next]) => next)).toEqual([true, true, true])
      expect(onSearchChange.mock.calls.map(([query]) => query)).toEqual(['Moscow', 'Petersburg', ''])
      expect(onValueChange).not.toHaveBeenCalled()
      expect(input).toHaveValue('Moscow')
      expect(new FormData(view.container.querySelector('form')!).get('city')).toBe('msk')
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    })

    it('forwards pasted and IME input drafts while the controlled popup stays closed', () => {
      const onSearchChange = vi.fn()
      const onOpenChange = vi.fn()
      const view = render(
        <Select
          options={options}
          value="msk"
          open={false}
          editable
          onOpenChange={onOpenChange}
          onSearchChange={onSearchChange}
        />,
      )
      const input = inputOf(view.container)
      input.focus()

      fireEvent.paste(input)
      fireEvent.input(input, { target: { value: 'Kyoto' } })
      fireEvent.compositionStart(input)
      fireEvent.input(input, { target: { value: '京都' } })
      fireEvent.compositionEnd(input, { data: '京都' })

      expect(onSearchChange.mock.calls.map(([query]) => query)).toEqual(['Moscow', 'Kyoto', '京都'])
      expect(onOpenChange.mock.calls.map(([next]) => next)).toEqual([true, true, true])
      expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    })

    it('creates a factory option only on Enter with trimmed input and keeps drafts out of form submission', async () => {
      const created: SelectOption = {
        value: 'city:new-york',
        label: 'New York City',
        icon: <svg data-testid="created-icon" />,
        description: 'Created option',
        custom: false,
      }
      const createOption = vi.fn(() => created)
      const onOptionsChange = vi.fn()
      const onValueChange = vi.fn()
      const view = render(
        <form>
          <Select
            name="city"
            options={options}
            value={null}
            editable
            createOption={createOption}
            onOptionsChange={onOptionsChange}
            onValueChange={onValueChange}
          />
        </form>,
      )
      const input = await focusEditable(view.container)
      expect(screen.queryByRole('button', { name: 'Edit options' })).toBeNull()
      fireEvent.change(input, { target: { value: '  New   York  ' } })
      expect(createOption).not.toHaveBeenCalled()
      const create = document.querySelector('[data-slot="select-create-option"]')
      expect(create?.textContent).toBe('Create New   York')
      expect(create?.closest('[role="listbox"]')).not.toBeNull()
      expect(document.querySelector('[role="option"] button')).toBeNull()
      expect(new FormData(view.container.querySelector('form') as HTMLFormElement).has('city')).toBe(false)

      fireEvent.keyDown(input, { key: 'Enter' })
      expect(createOption).toHaveBeenCalledExactlyOnceWith('New   York')
      expect(onOptionsChange).toHaveBeenCalledWith([...options, { ...created, custom: true }])
      expect(onValueChange).toHaveBeenCalledWith(created.value)
      expect(input).not.toHaveAttribute('name')
    })

    it('uses the default Create option on click and keeps local additions across options prop updates', async () => {
      const onValueChange = vi.fn()
      const view = render(<Select options={options} editable onValueChange={onValueChange} />)
      const input = await focusEditable(view.container)
      fireEvent.change(input, { target: { value: '  New City  ' } })
      expect(document.querySelector('[data-slot="select-create-option"]')).toHaveTextContent('Create New City')
      fireEvent.click(document.querySelector('[data-slot="select-create-option"]') as HTMLElement)
      expect(onValueChange).toHaveBeenCalledWith('New City')
      expect(input).toHaveValue('New City')
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())

      fireEvent.click(input)
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toHaveAttribute('data-state', 'open'))
      await waitFor(() => expect(document.querySelector('[data-slot="select-option"]')).toHaveTextContent('New City'))
      view.rerender(<Select options={options.map((option) => ({ ...option }))} editable />)
      await waitFor(() => expect(document.querySelector('[data-slot="select-option"]')).toHaveTextContent('New City'))
    })

    it('shows the recreated label after deleting and creating a custom option with the same local value', async () => {
      const createOption = vi.fn((input: string) => ({ value: 'id', label: input }))
      const view = render(<Select options={options} editable createOption={createOption} />)
      const input = await focusEditable(view.container)

      fireEvent.change(input, { target: { value: 'Alpha' } })
      fireEvent.keyDown(input, { key: 'Enter' })
      await waitFor(() => expect(input).toHaveValue('Alpha'))

      fireEvent.click(input)
      await findListbox()
      fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
      fireEvent.click(await screen.findByRole('button', { name: 'Delete option Alpha' }))
      await waitFor(() => expect(input).toHaveValue(''))
      expect(listboxOf()).toBeInTheDocument()

      fireEvent.change(input, { target: { value: 'Beta' } })
      fireEvent.keyDown(input, { key: 'Enter' })
      await waitFor(() => expect(input).toHaveValue('Beta'))
      expect(createOption.mock.calls.map(([query]) => query)).toEqual(['Alpha', 'Beta'])

      fireEvent.click(input)
      await waitFor(() => expect(screen.getAllByRole('option', { name: 'Beta' })).toHaveLength(1))
      expect(screen.queryByRole('option', { name: 'Alpha' })).toBeNull()
    })

    it('shows only custom options with leading icon slots in Manage options and clears a deleted selected value', async () => {
      const selectedCustom: SelectOption = { value: 'mine', label: 'Personal city', description: 'Saved', custom: true }
      const remainingCustom: SelectOption = { value: 'saved', label: 'Saved city', custom: true }
      const onOptionsChange = vi.fn()
      const onValueChange = vi.fn()
      const select = (available: SelectOption[], value: string | null) => (
        <Select
          options={available}
          value={value}
          editable
          onOptionsChange={onOptionsChange}
          onValueChange={onValueChange}
        />
      )
      const view = render(select([...options, selectedCustom, remainingCustom], 'mine'))
      const input = await focusEditable(view.container)
      expect(input).toHaveValue('Personal city')
      expect(screen.queryByRole('button', { name: /Delete option/ })).toBeNull()
      expect(screen.queryByRole('button', { name: /Remove/ })).toBeNull()
      expect(document.querySelector('[data-slot="select-active-remove"]')).toBeNull()

      fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
      const manageList = await screen.findByRole('list', { name: 'Manage custom options' })
      expect(screen.queryByRole('listbox')).toBeNull()
      expect(manageList.querySelectorAll('[role="listitem"]')).toHaveLength(2)
      expect(manageList).not.toHaveTextContent('Moscow')
      expect(manageList.querySelectorAll('[data-slot="cell-before"]')).toHaveLength(0)
      expect(screen.getByText('Manage custom options')).toBeInTheDocument()
      const rows = [...manageList.querySelectorAll<HTMLElement>('[role="listitem"]')]
      const selectedRow = rows[0]!
      const remainingRow = rows[1]!
      expect(selectedRow).toHaveAttribute('data-slot', 'select-manage-row')
      expect(selectedRow).toHaveTextContent('Personal city')
      expect(selectedRow.querySelector('[data-slot="select-manage-description"]')).toHaveTextContent('Saved')
      expect(selectedRow).not.toHaveAttribute('tabindex')
      expect(selectedRow).not.toHaveAttribute('aria-pressed')
      expect(remainingRow).toBeInTheDocument()
      const selectedDelete = screen.getByRole('button', { name: 'Delete option Personal city' })
      expect(selectedDelete).toHaveFocus()
      expect(selectedDelete.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')

      fireEvent.click(selectedDelete)
      expect(onOptionsChange).toHaveBeenCalledTimes(1)
      expect(onOptionsChange).toHaveBeenLastCalledWith([...options, remainingCustom])
      expect(onValueChange).toHaveBeenCalledWith(null)
      view.rerender(select([...options, remainingCustom], null))
      await waitFor(() => expect(screen.getByRole('button', { name: 'Delete option Saved city' })).toHaveFocus())

      fireEvent.click(screen.getByRole('button', { name: 'Delete option Saved city' }))
      expect(onOptionsChange).toHaveBeenCalledTimes(2)
      expect(onOptionsChange).toHaveBeenLastCalledWith(options)
      view.rerender(select(options, null))
      await findListbox()
      await waitFor(() => expect(input).toHaveFocus())
      expect(screen.queryByRole('list', { name: 'Manage custom options' })).toBeNull()
      expect(screen.queryByRole('button', { name: /Delete option/ })).toBeNull()
      expect(input).toHaveValue('')
      view.unmount()

      const withIcon = render(
        <Select
          options={[
            { value: 'icon', label: 'Icon option', custom: true, icon: <svg data-testid="manage-icon" /> },
            { value: 'plain', label: 'Plain option', custom: true },
          ]}
          editable
        />,
      )
      await focusEditable(withIcon.container)
      fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
      const iconList = await screen.findByRole('list', { name: 'Manage custom options' })
      const iconRows = [...iconList.querySelectorAll<HTMLElement>('[role="listitem"]')]
      const iconSlots = iconRows.map((row) => row.querySelector<HTMLElement>('[data-slot="select-manage-icon"]'))
      expect(iconSlots[0]).toHaveAttribute('aria-hidden', 'true')
      expect(iconSlots[0]?.querySelector('[data-testid="manage-icon"]')).toBeInTheDocument()
      expect(iconSlots[1]).toHaveAttribute('aria-hidden', 'true')
      expect(iconSlots[1]).toBeEmptyDOMElement()
      expect(iconRows.every((row) => row.querySelector('[data-slot="cell-before"]') != null)).toBe(true)
    })

    it('returns to the input from Manage options via Tab, Done, Shift+Tab and Escape', async () => {
      const onBlur = vi.fn()
      const view = render(
        <>
          <Select
            options={[...options, { value: 'mine', label: 'Personal city', custom: true }]}
            editable
            onBlur={onBlur}
          />
          <button type="button" data-testid="next-control">
            Next
          </button>
        </>,
      )
      const input = inputOf(view.container)
      const next = screen.getByTestId('next-control')
      input.focus()
      await findListbox()
      expect(tabKey(input)).toBe(false)
      const edit = screen.getByRole('button', { name: 'Edit options' })
      expect(edit).toHaveFocus()
      expect(onBlur).not.toHaveBeenCalled()
      expect(tabKey(edit, true)).toBe(false)
      expect(input).toHaveFocus()
      expect(tabKey(input)).toBe(false)
      expect(edit).toHaveFocus()
      const popup = popupOf('popover')
      expect(tabKey(edit)).toBe(true)
      expect(input).toHaveFocus()
      expect(input).toHaveAttribute('aria-expanded', 'false')
      expect(popup).toHaveAttribute('inert')
      expect(onBlur).not.toHaveBeenCalled()

      next.focus()
      expect(onBlur).toHaveBeenCalledTimes(1)

      input.focus()
      await findListbox()
      expect(popupOf('popover')).not.toHaveAttribute('inert')

      fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
      const done = await screen.findByRole('button', { name: 'Done' })
      done.focus()
      const donePopup = popupOf('popover')
      expect(tabKey(done)).toBe(true)
      expect(input).toHaveFocus()
      expect(input).toHaveAttribute('aria-expanded', 'false')
      expect(donePopup).toHaveAttribute('inert')
      expect(onBlur).toHaveBeenCalledTimes(1)
      next.focus()
      expect(onBlur).toHaveBeenCalledTimes(2)

      input.focus()
      await findListbox()
      fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
      const doneButton = await screen.findByRole('button', { name: 'Done' })
      fireEvent.click(doneButton)
      await waitFor(() => expect(input).toHaveFocus())
      expect(listboxOf()).toBeInTheDocument()
      expect(screen.queryByRole('list', { name: 'Manage custom options' })).toBeNull()
      fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
      const deleteButton = await screen.findByRole('button', { name: 'Delete option Personal city' })
      fireEvent.keyDown(deleteButton, { key: 'Tab', shiftKey: true })
      await waitFor(() => expect(input).toHaveFocus())
      expect(screen.queryByRole('list', { name: 'Manage custom options' })).toBeNull()
      fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
      const escapeButton = await screen.findByRole('button', { name: 'Delete option Personal city' })
      fireEvent.keyDown(escapeButton, { key: 'Escape' })
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
      expect(input).toHaveFocus()
    })

    it('hands Tab back to the parent Sheet without closing it', async () => {
      const onBlur = vi.fn()
      render(
        <Sheet open title="Preferences">
          <div>
            <Select
              aria-label="City"
              options={[...options, { value: 'mine', label: 'Personal city', custom: true }]}
              editable
              onBlur={onBlur}
            />
            <button type="button" data-testid="next-control">
              Next in Sheet
            </button>
          </div>
        </Sheet>,
      )
      const input = screen.getByRole('combobox', { name: 'City' })
      const next = screen.getByTestId('next-control')
      input.focus()
      await screen.findByRole('button', { name: 'Edit options' })
      const edit = screen.getByRole('button', { name: 'Edit options' })
      const popup = popupOf('popover')
      expect(tabKey(edit)).toBe(true)
      expect(input).toHaveFocus()
      expect(input).toHaveAttribute('aria-expanded', 'false')
      expect(popup).toHaveAttribute('inert')
      expect(screen.getByRole('dialog', { name: 'Preferences' })).toBeInTheDocument()
      expect(onBlur).not.toHaveBeenCalled()
      next.focus()
      expect(next).toHaveFocus()
      expect(onBlur).toHaveBeenCalledTimes(1)
      expect(screen.getByRole('dialog', { name: 'Preferences' })).toBeInTheDocument()
    })

    it('deletes an uncontrolled created option and clears its committed form value', async () => {
      const onValueChange = vi.fn()
      const view = render(
        <form>
          <Select name="city" options={options} editable onValueChange={onValueChange} />
        </form>,
      )
      const input = await focusEditable(view.container)
      fireEvent.change(input, { target: { value: 'Personal city' } })
      fireEvent.keyDown(input, { key: 'Enter' })
      expect(onValueChange).toHaveBeenCalledWith('Personal city')
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())

      fireEvent.click(input)
      await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toHaveAttribute('data-state', 'open'))
      fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
      fireEvent.click(await screen.findByRole('button', { name: 'Delete option Personal city' }))

      expect(onValueChange).toHaveBeenLastCalledWith(null)
      await findListbox()
      await waitFor(() => expect(input).toHaveFocus())
      expect(input).toHaveValue('')
      expect(new FormData(view.container.querySelector('form') as HTMLFormElement).has('city')).toBe(false)
    })

    it('keeps disabled duplicates visible through a custom filter and blocks Create and selection', async () => {
      const onOptionsChange = vi.fn()
      const onValueChange = vi.fn()
      const duplicate: SelectOption = { value: 'nyc', label: 'New York', disabled: true }
      const view = render(
        <Select
          options={[...options, duplicate]}
          editable
          filterOption={() => false}
          onOptionsChange={onOptionsChange}
          onValueChange={onValueChange}
        />,
      )
      const input = await focusEditable(view.container)
      fireEvent.change(input, { target: { value: 'nyc' } })
      expect(screen.getByRole('option', { name: 'New York' })).toHaveAttribute('aria-disabled', 'true')
      expect(document.querySelector('[data-slot="select-create-option"]')).toBeNull()
      fireEvent.keyDown(input, { key: 'Enter' })
      expect(onOptionsChange).not.toHaveBeenCalled()
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it('reuses factory collisions and throws on invalid results before callbacks', async () => {
      const onOptionsChange = vi.fn()
      const onValueChange = vi.fn()
      const view = render(
        <Select
          options={options}
          editable
          createOption={() => ({ value: 'spb', label: 'Custom label' })}
          onOptionsChange={onOptionsChange}
          onValueChange={onValueChange}
        />,
      )
      const input = await focusEditable(view.container)
      fireEvent.change(input, { target: { value: 'brand new' } })
      fireEvent.keyDown(input, { key: 'Enter' })
      expect(onOptionsChange).not.toHaveBeenCalled()
      expect(onValueChange).toHaveBeenCalledWith('spb')
      view.unmount()

      const errors: unknown[] = []
      const captureError = (event: ErrorEvent) => {
        event.preventDefault()
        errors.push(event.error)
      }
      window.addEventListener('error', captureError)
      try {
        for (const result of [
          { value: '', label: 'Label' },
          { value: 'value', label: '' },
          { value: 'value', label: 'Label', disabled: false },
        ]) {
          errors.length = 0
          const change = vi.fn()
          const select = render(
            <Select options={options} editable createOption={() => result as never} onOptionsChange={change} />,
          )
          const editableInput = await focusEditable(select.container)
          fireEvent.change(editableInput, { target: { value: 'new value' } })
          fireEvent.keyDown(editableInput, { key: 'Enter' })
          await waitFor(() => expect(errors[0]).toBeInstanceOf(TypeError))
          expect(change).not.toHaveBeenCalled()
          select.unmount()
        }
      } finally {
        window.removeEventListener('error', captureError)
      }
    })

    it('submits one hidden input by name only when enabled and non-null, and disables the trigger', () => {
      const view = render(
        <form>
          <Select options={options} name="city" />
        </form>,
      )
      const form = view.container.querySelector('form') as HTMLFormElement
      expect(view.container.querySelector('input[type="hidden"]')).toBeNull()
      expect(new FormData(form).has('city')).toBe(false)
      view.rerender(
        <form>
          <Select options={options} name="city" value="msk" />
        </form>,
      )
      const hidden = view.container.querySelector<HTMLInputElement>('input[type="hidden"][data-slot="select-value"]')
      expect(hidden?.name).toBe('city')
      expect(hidden?.value).toBe('msk')
      expect(hidden?.hasAttribute('required') || hidden?.hasAttribute('pattern')).toBe(false)
      expect(new FormData(form).get('city')).toBe('msk')
      expect(form.checkValidity()).toBe(true)
      view.rerender(<Select options={options} name="city" value="msk" disabled />)
      expect(view.container.querySelector('input[type="hidden"]')).toBeNull()
      view.rerender(<Select options={options} value="msk" />)
      expect(view.container.querySelector('input[type="hidden"]')).toBeNull()
      view.rerender(<Select options={options} name="city" value={null} />)
      expect(view.container.querySelector('input[type="hidden"]')).toBeNull()

      stubMatchMedia({ md: false, reducedMotion: false })
      const disabled = render(<Select options={options} disabled name="city" value="msk" />)
      const trigger = triggerOf(disabled.container)
      expect(trigger).toBeDisabled()
      fireEvent.click(trigger)
      expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
    })

    it('handles external removal and reorder through generic props and raw fallback', () => {
      const reordered = [options[1]!, options[0]!, options[3]!]
      const view = render(<Select options={options} value="msk" />)
      expect(view.container.querySelector('[data-slot="select-value-label"]')).toHaveTextContent('Moscow')
      view.rerender(<Select options={reordered} value="msk" />)
      expect(view.container.querySelector('[data-slot="select-value-label"]')).toHaveTextContent('Moscow')
      view.rerender(<Select options={reordered} value="kzn" />)
      expect(view.container.querySelector('[data-slot="select-raw-value"]')).toHaveTextContent('kzn')
    })

    it('emits composite blur once per popup or trigger exit to outside', async () => {
      const onBlur = vi.fn()
      const onFocus = vi.fn()
      const view = render(<Select options={options} onBlur={onBlur} onFocus={onFocus} />)
      const trigger = triggerOf(view.container)
      trigger.focus()
      const listbox = await openListbox(view.container)
      expect(onBlur).not.toHaveBeenCalled()
      fireEvent.blur(listbox, { relatedTarget: document.body })
      expect(onBlur).toHaveBeenCalledTimes(1)
      fireEvent.blur(trigger, { relatedTarget: document.body })
      expect(onBlur).toHaveBeenCalledTimes(2)
      expect(onFocus).toHaveBeenCalledTimes(1)
    })
  })

  describe('layout', () => {
    it('reserves logical padding and chevron space at each size', () => {
      for (const size of ['sm', 'md', 'lg'] as const) {
        const pad = `var(--minis-padding-control-${size})`
        const icon = `var(--minis-size-icon-${size})`
        const gap = `var(--minis-gap-control-${size})`
        const plain = render(<Select options={options} size={size} />)
        expect(triggerOf(plain.container)).toHaveClass(`min-h-control-${size}`, `pe-[calc(${pad}+${icon}+${gap})]`)
        plain.unmount()

        const adorned = render(<Select options={options} size={size} before="Pin" after="More" />)
        expect(triggerOf(adorned.container)).toHaveClass(
          `min-h-control-${size}`,
          `ps-[calc(${pad}+${icon}+${gap})]`,
          `pe-[calc(${pad}+${icon}+${icon}+${gap}+${gap})]`,
        )
        adorned.unmount()
      }
    })
  })
})

// Type-level checks live at module scope: packages/minis/tsconfig.json includes tests.
const buttonRef = (node: HTMLButtonElement | null) => void node
const inputRef = (node: HTMLInputElement | null) => void node
const buttonProps: SelectProps = {
  options,
  ref: buttonRef,
  onClick: (event) => void (event.currentTarget satisfies HTMLButtonElement),
}
const inputProps: SelectProps = {
  options,
  editable: true,
  ref: inputRef,
  onClick: (event) => void (event.currentTarget satisfies HTMLInputElement),
  createOption: (input) => ({ value: `city:${input}`, label: input }),
}
void buttonProps
void inputProps

// @ts-expect-error editable Select forwards its ref to an HTMLInputElement
const wrongRefProps: SelectProps = { options, editable: true, ref: buttonRef }
void wrongRefProps

// @ts-expect-error createOption is available only in editable mode
const wrongCreateProps: SelectProps = { options, createOption: (input: string) => ({ value: input, label: input }) }
void wrongCreateProps

// @ts-expect-error editable Select displays its selected label or raw value
const wrongRenderValueProps: SelectProps = { options, editable: true, renderValue: (option) => option.label }
void wrongRenderValueProps
