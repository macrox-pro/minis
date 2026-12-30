import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithHostBack } from '../../testing/host-back'
import { Field } from './field'
import { Select, selectVariants } from './select'
import { Sheet } from './sheet'
import type { SelectOption, SelectProps } from './select'

const options: SelectOption[] = [
  { value: 'msk', label: 'Moscow', description: 'Capital' },
  { value: 'spb', label: 'Petersburg' },
  { value: 'kzn', label: 'Kazan', disabled: true },
  { value: 'ekb', label: 'Yekaterinburg' },
]

/** Controllable width media stub so tests can cross the 48rem breakpoint. */
function stubMatchMedia(initialMd: boolean) {
  let md = initialMd
  const queries = new Map<string, { listeners: Set<() => void>; list: MediaQueryList }>()
  vi.stubGlobal('matchMedia', (query: string) => {
    let entry = queries.get(query)
    if (!entry) {
      const listeners = new Set<() => void>()
      const list = {
        get matches() {
          return query.includes('48rem') ? md : false
        },
        media: query,
        addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
        removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      } as unknown as MediaQueryList
      entry = { listeners, list }
      queries.set(query, entry)
    }
    return entry.list
  })
  return {
    setMd(next: boolean) {
      md = next
      for (const [query, entry] of queries) {
        if (query.includes('48rem')) for (const listener of entry.listeners) listener()
      }
    },
  }
}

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

function popupOf(slot: 'popover' | 'sheet'): HTMLElement {
  const node = document.querySelector<HTMLElement>(`[data-slot="${slot}"]`)
  expect(node, `${slot} should be open`).not.toBeNull()
  return node as HTMLElement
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

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Select trigger and value', () => {
  it('renders a button trigger in the field wrapper with ARIA links, slots, ref and className', () => {
    stubMatchMedia(true)
    const ref = { current: null as HTMLButtonElement | null }
    const view = render(
      <Select ref={ref} aria-label="City" options={options} placeholder="Choose a city" before="Pin" after="More" />,
    )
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
    expect(view.container.querySelector('[data-slot="select-placeholder"]')).toHaveTextContent('Choose a city')
    expect(view.container.querySelector('[data-slot="select-placeholder"]')).toHaveClass('text-muted-foreground')
    expect(ref.current).toBe(trigger)
    expect(trigger.className).toContain('min-h-control-md')
    expect(trigger.className).toContain('px-padding-control-md')
    expect(trigger.className).toContain('ps-[calc(')
    expect(trigger.className).toContain('pe-[calc(')
  })

  it('keeps the trigger mounted across decoration changes and applies size classes', () => {
    const control = (after?: string) => <Select aria-label="City" options={options} after={after} />
    const view = render(control())
    const trigger = triggerOf(view.container)
    trigger.focus()
    view.rerender(control('More'))
    expect(trigger).toHaveFocus()
    view.rerender(control())
    expect(trigger).toHaveFocus()

    for (const size of ['sm', 'md', 'lg'] as const) {
      const sized = render(<Select aria-label="City" size={size} options={options} />)
      expect(triggerOf(sized.container).className).toContain(selectVariants({ size }))
      const stack = sized.container.querySelector('[data-slot="select-after"]')?.firstElementChild
      expect(stack?.className).toContain('pointer-events-none inline-flex items-center')
      expect(stack?.className).toContain(`gap-gap-control-${size}`)
    }
  })

  it('renders controlled, uncontrolled, icon, raw fallback and no duplicate combobox roles', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const optionsWithIcon = [
      { value: 'msk', label: 'Moscow', icon: <svg data-testid="city-icon" /> },
      ...options.slice(1),
    ]
    const view = render(
      <Select aria-label="City" options={optionsWithIcon} value="msk" onValueChange={onValueChange} />,
    )
    const trigger = triggerOf(view.container)
    expect(trigger).toHaveTextContent('Moscow')
    expect(view.container.querySelector('[data-slot="select-value-icon"] svg')).not.toBeNull()
    expect(view.container.querySelector('[role="combobox"]')).toBeNull()

    fireEvent.click(trigger)
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    const selected = document.querySelector('[data-slot="select-option"][aria-selected="true"]') as HTMLElement
    fireEvent.click(selected)
    expect(onValueChange).not.toHaveBeenCalled()
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())

    view.rerender(<Select aria-label="City" options={options} value={null} onValueChange={onValueChange} />)
    expect(trigger).toHaveTextContent('')
    view.rerender(<Select aria-label="City" options={options} value="unknown" onValueChange={onValueChange} />)
    expect(view.container.querySelector('[data-slot="select-raw-value"]')).toHaveTextContent('unknown')
  })

  it('renders placeholder, renderValue and renderOption with state arguments', async () => {
    stubMatchMedia(true)
    const view = render(
      <Select
        aria-label="City"
        options={options}
        placeholder="Pick one"
        renderValue={(option) => <span data-testid="custom-value">Custom {option.label}</span>}
      />,
    )
    expect(screen.queryByTestId('custom-value')).toBeNull()
    expect(view.container.querySelector('[data-slot="select-placeholder"]')).toHaveTextContent('Pick one')

    view.rerender(
      <Select
        aria-label="City"
        options={options}
        value="msk"
        renderValue={(option) => <span data-testid="custom-value">Custom {option.label}</span>}
        renderOption={(option, state) => (
          <span data-testid={`option-${option.value}`}>
            {option.label} {String(state.selected)} {String(state.active)} {String(state.disabled)}
          </span>
        )}
      />,
    )
    expect(screen.getByTestId('custom-value')).toHaveTextContent('Custom Moscow')
    fireEvent.click(triggerOf(view.container))
    const option = await waitFor(() => screen.getByTestId('option-msk'))
    expect(option).toHaveTextContent('Moscow true true false')
    expect(document.querySelector('[data-slot="select-option-icon"]')).toBeNull()
  })

  it('renders option icons, descriptions and a selected check in the default row', async () => {
    stubMatchMedia(true)
    const view = render(
      <Select
        aria-label="City"
        defaultValue="msk"
        options={[{ ...options[0]!, icon: <svg data-testid="row-icon" /> }, ...options.slice(1)]}
      />,
    )
    fireEvent.click(triggerOf(view.container))
    const selected = await waitFor(
      () => document.querySelector('[data-slot="select-option"][aria-selected="true"]') as HTMLElement,
    )
    expect(selected.querySelector('[data-slot="select-option-icon"] svg')).not.toBeNull()
    expect(selected.querySelector('[data-slot="select-option-description"]')).toHaveTextContent('Capital')
    expect(selected.querySelector('[data-slot="select-option-check"] svg')).not.toBeNull()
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

describe('Select popup, focus and keyboard', () => {
  it('opens a non-modal Popover at or above md and focuses the non-searchable listbox', async () => {
    stubMatchMedia(true)
    const onOpenChange = vi.fn()
    const view = render(<Select aria-label="City" options={options} onOpenChange={onOpenChange} />)
    const trigger = triggerOf(view.container)
    fireEvent.click(trigger)
    const popover = await waitFor(() => popupOf('popover'))
    expect(popover).toHaveAttribute('role', 'dialog')
    expect(popover).not.toHaveAttribute('aria-modal', 'true')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const listbox = listboxOf()
    expect(listbox).toHaveAttribute('role', 'listbox')
    expect(listbox).toHaveAttribute('tabindex', '-1')
    expect(listbox).not.toHaveAttribute('aria-multiselectable')
    await waitFor(() => expect(listbox).toHaveFocus())
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(activeOption()).not.toBeNull()
    expect(activeOption()?.getAttribute('role')).toBe('option')
  })

  it('opens a modal Sheet below md and traps Tab inside for non-editable Select', async () => {
    stubMatchMedia(false)
    const view = render(<Select aria-label="City" options={options} />)
    fireEvent.click(triggerOf(view.container))
    const sheet = await waitFor(() => popupOf('sheet'))
    expect(sheet).toHaveAttribute('role', 'dialog')
    expect(sheet).toHaveAttribute('aria-modal', 'true')
    const listbox = await waitFor(() => listboxOf())
    await waitFor(() => expect(listbox).toHaveFocus())
    fireEvent.keyDown(listbox, { key: 'Tab' })
    expect(sheet.contains(document.activeElement) || document.activeElement === sheet).toBe(true)
  })

  it('moves the active option with Arrow/Home/End/Enter, skipping disabled options and wrapping', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const view = render(<Select aria-label="City" options={options} onValueChange={onValueChange} />)
    fireEvent.click(triggerOf(view.container))
    const listbox = await waitFor(() => listboxOf())
    await waitFor(() => expect(listbox).toHaveFocus())
    expect(activeOption()).toHaveTextContent('Moscow')
    fireEvent.keyDown(listbox, { key: 'ArrowDown' })
    expect(activeOption()).toHaveTextContent('Petersburg')
    fireEvent.keyDown(listbox, { key: 'ArrowDown' })
    expect(activeOption()).toHaveTextContent('Yekaterinburg')
    fireEvent.keyDown(listbox, { key: 'ArrowDown' })
    expect(activeOption()).toHaveTextContent('Moscow')
    fireEvent.keyDown(listbox, { key: 'ArrowUp' })
    expect(activeOption()).toHaveTextContent('Yekaterinburg')
    fireEvent.keyDown(listbox, { key: 'Home' })
    expect(activeOption()).toHaveTextContent('Moscow')
    fireEvent.keyDown(listbox, { key: 'End' })
    expect(activeOption()).toHaveTextContent('Yekaterinburg')
    fireEvent.keyDown(listbox, { key: 'Enter' })
    expect(onValueChange).toHaveBeenCalledWith('ekb')
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    await waitFor(() => expect(triggerOf(view.container)).toHaveFocus())
  })

  it('selects with pointer click and Space, ignores disabled options and closes single select', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const view = render(<Select aria-label="City" options={options} onValueChange={onValueChange} />)
    const trigger = triggerOf(view.container)
    fireEvent.click(trigger)
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    const disabled = document.querySelector('[data-slot="select-option"][aria-disabled="true"]') as HTMLElement
    expect(disabled).toHaveTextContent('Kazan')
    fireEvent.click(disabled)
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText('Moscow'))
    expect(onValueChange).toHaveBeenCalledWith('msk')
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())

    fireEvent.click(trigger)
    const listbox = await waitFor(() => listboxOf())
    await waitFor(() => expect(listbox).toHaveFocus())
    fireEvent.keyDown(listbox, { key: 'ArrowDown' })
    fireEvent.keyDown(listbox, { key: ' ' })
    expect(onValueChange).toHaveBeenLastCalledWith('spb')
  })

  it('runs typeahead over labels without selecting until Enter', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const view = render(<Select aria-label="City" options={options} onValueChange={onValueChange} />)
    fireEvent.click(triggerOf(view.container))
    const listbox = await waitFor(() => listboxOf())
    await waitFor(() => expect(listbox).toHaveFocus())
    fireEvent.keyDown(listbox, { key: 'p' })
    expect(activeOption()).toHaveTextContent('Petersburg')
    fireEvent.keyDown(listbox, { key: 'y' })
    expect(activeOption()).toHaveTextContent('Yekaterinburg')
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.keyDown(listbox, { key: 'Enter' })
    expect(onValueChange).toHaveBeenCalledWith('ekb')
  })

  it('searchable select focuses the input combobox, filters, resets uncontrolled query on close', async () => {
    stubMatchMedia(true)
    const onSearchChange = vi.fn()
    const view = render(<Select aria-label="City" options={options} searchable onSearchChange={onSearchChange} />)
    const trigger = triggerOf(view.container)
    fireEvent.click(trigger)
    const input = await waitFor(() => {
      const el = document.querySelector<HTMLInputElement>('[data-slot="select-search"]')
      expect(el).not.toBeNull()
      return el as HTMLInputElement
    })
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
    const reopened = await waitFor(() => document.querySelector<HTMLInputElement>('[data-slot="select-search"]')!)
    expect(reopened).toHaveValue('')
    expect(document.querySelectorAll('[data-slot="select-option"]')).toHaveLength(4)
  })

  it('keeps a controlled query across close and Escape without rewriting it', async () => {
    stubMatchMedia(true)
    const onSearchChange = vi.fn()
    const view = render(
      <Select aria-label="City" options={options} searchable searchValue="peters" onSearchChange={onSearchChange} />,
    )
    fireEvent.click(triggerOf(view.container))
    const input = await waitFor(() => document.querySelector<HTMLInputElement>('[data-slot="select-search"]')!)
    expect(input).toHaveValue('peters')
    expect(document.querySelectorAll('[data-slot="select-option"]')).toHaveLength(1)
    fireEvent.change(input, { target: { value: 'msk' } })
    expect(onSearchChange).toHaveBeenCalledWith('msk')
    expect(input).toHaveValue('peters')
    expect(document.querySelectorAll('[data-slot="select-option"]')).toHaveLength(1)
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    expect(onSearchChange).toHaveBeenLastCalledWith('msk')
  })

  it('uses custom filterOption, empty content and Enter from the search input', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const filterOption = vi.fn((option: SelectOption, query: string) => option.value.startsWith(query))
    const view = render(
      <Select
        aria-label="City"
        options={options}
        searchable
        defaultValue="msk"
        filterOption={filterOption}
        empty={<span data-testid="empty">Nothing here</span>}
        onValueChange={onValueChange}
      />,
    )
    fireEvent.click(triggerOf(view.container))
    const input = await waitFor(() => document.querySelector<HTMLInputElement>('[data-slot="select-search"]')!)
    fireEvent.change(input, { target: { value: 'ek' } })
    expect(filterOption).toHaveBeenCalledWith(expect.objectContaining({ value: 'ekb' }), 'ek')
    expect(document.querySelectorAll('[data-slot="select-option"]')).toHaveLength(1)
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onValueChange).toHaveBeenCalledWith('ekb')

    fireEvent.click(triggerOf(view.container))
    const reopened = await waitFor(() => document.querySelector<HTMLInputElement>('[data-slot="select-search"]')!)
    fireEvent.change(reopened, { target: { value: 'nothing' } })
    expect(screen.getByTestId('empty')).toHaveTextContent('Nothing here')
  })

  it('closes on Escape and outside press, returns focus, and keeps one host Back owner at both widths', async () => {
    for (const wide of [true, false]) {
      stubMatchMedia(wide)
      const { view, counts, connect } = renderWithHostBack(<Select aria-label="City" options={options} />)
      await connect()
      fireEvent.click(triggerOf(view.container))
      const slot = wide ? 'popover' : 'sheet'
      await waitFor(() => expect(popupOf(slot)).not.toBeNull())
      expect(counts.acquisitions).toBe(1)
      fireEvent.click(await screen.findByTestId('host-back'))
      await waitFor(() => expect(document.querySelector(`[data-slot="${slot}"]`)).toBeNull())
      expect(counts.releases).toBe(1)
      await waitFor(() => expect(triggerOf(view.container)).toHaveFocus())
      view.unmount()
    }

    stubMatchMedia(true)
    const view = render(<Select aria-label="City" options={options} />)
    const trigger = triggerOf(view.container)
    fireEvent.click(trigger)
    await waitFor(() => expect(popupOf('popover')).not.toBeNull())
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())

    const outsideValueChange = vi.fn()
    const outsideView = render(
      <Select aria-label="City" options={options} defaultValue="msk" onValueChange={outsideValueChange} />,
    )
    const outsideTrigger = triggerOf(outsideView.container)
    fireEvent.click(outsideTrigger)
    await waitFor(() => expect(popupOf('popover')).not.toBeNull())
    fireEvent.pointerDown(document.body)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    await waitFor(() => expect(outsideTrigger).toHaveFocus())
    expect(outsideValueChange).not.toHaveBeenCalled()
    expect(outsideTrigger).toHaveTextContent('Moscow')
  })

  it('keeps editable input focus and uses an anchored non-dialog popup at both widths', async () => {
    for (const wide of [true, false]) {
      stubMatchMedia(wide)
      const onValueChange = vi.fn()
      const view = render(
        <Select aria-label="City" options={options} defaultValue="msk" editable onValueChange={onValueChange} />,
      )
      const input = inputOf(view.container)
      input.focus()
      const popover = await waitFor(() => popupOf('popover'))
      await waitFor(() => expect(input).toHaveFocus())
      expect(popover).not.toHaveAttribute('role', 'dialog')
      expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
      expect(input).toHaveAttribute('role', 'combobox')
      expect(input).toHaveAttribute('aria-autocomplete', 'list')
      expect(input).toHaveAttribute('aria-haspopup', 'listbox')
      expect(input.getAttribute('aria-controls')).toBe(listboxOf().id)

      fireEvent.change(input, { target: { value: 'pe' } })
      expect(document.querySelectorAll('[data-slot="select-option"]')).toHaveLength(1)
      expect(activeOption()).toHaveTextContent('Petersburg')

      expect(onValueChange).not.toHaveBeenCalled()
      expect(input).toHaveFocus()
      expect(popover).toHaveAttribute('data-state', 'open')
      expect(document.querySelector('[data-slot="popover"]')).toBe(popover)
      view.unmount()
    }
  })

  it('commits selection with focus return and closes on backdrop press without value changes on the mobile Sheet', async () => {
    stubMatchMedia(false)
    const onValueChange = vi.fn()
    const view = render(<Select aria-label="City" options={options} onValueChange={onValueChange} />)
    const trigger = triggerOf(view.container)
    fireEvent.click(trigger)
    await waitFor(() => expect(popupOf('sheet')).not.toBeNull())
    await waitFor(() => expect(listboxOf()).toHaveFocus())
    fireEvent.click(screen.getByRole('option', { name: 'Petersburg' }))
    expect(onValueChange).toHaveBeenLastCalledWith('spb')
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
    expect(trigger).toHaveTextContent('Petersburg')

    fireEvent.click(trigger)
    await waitFor(() => expect(popupOf('sheet')).not.toBeNull())
    fireEvent.mouseDown(document.querySelector('[data-slot="sheet-backdrop"]') as HTMLElement)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(trigger).toHaveTextContent('Petersburg')
  })

  it('toggles open and closed from the trigger on both widths without changing the value', async () => {
    for (const wide of [true, false]) {
      stubMatchMedia(wide)
      const onValueChange = vi.fn()
      const view = render(
        <Select aria-label="City" options={options} defaultValue="msk" onValueChange={onValueChange} />,
      )
      const trigger = triggerOf(view.container)
      const slot = wide ? 'popover' : 'sheet'
      fireEvent.click(trigger)
      await waitFor(() => expect(popupOf(slot)).not.toBeNull())
      fireEvent.click(trigger)
      await waitFor(() => expect(document.querySelector(`[data-slot="${slot}"]`)).toBeNull())
      expect(onValueChange).not.toHaveBeenCalled()
      expect(trigger).toHaveTextContent('Moscow')
      await waitFor(() => expect(trigger).toHaveFocus())
      view.unmount()
    }
  })

  it('supports controlled and uncontrolled open state and caller click cancellation', async () => {
    stubMatchMedia(true)
    const onOpenChange = vi.fn()
    const view = render(<Select aria-label="City" options={options} open={false} onOpenChange={onOpenChange} />)
    fireEvent.click(triggerOf(view.container))
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    view.rerender(<Select aria-label="City" options={options} open onOpenChange={onOpenChange} />)
    await waitFor(() => expect(popupOf('popover')).not.toBeNull())
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(document.querySelector('[data-slot="popover"]')).not.toBeNull()
    view.rerender(<Select aria-label="City" options={options} open={false} onOpenChange={onOpenChange} />)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())

    const blocked = render(<Select aria-label="City" options={options} onClick={(e) => e.preventDefault()} />)
    fireEvent.click(triggerOf(blocked.container))
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())

    render(<Select aria-label="City" options={options} defaultOpen />)
    await waitFor(() => expect(popupOf('popover')).not.toBeNull())
  })

  it('falls back to the Sheet when matchMedia is unavailable and swaps branches when the breakpoint crosses', async () => {
    vi.stubGlobal('matchMedia', undefined)
    const view = render(<Select aria-label="City" options={options} />)
    fireEvent.click(triggerOf(view.container))
    await waitFor(() => expect(popupOf('sheet')).not.toBeNull())
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())
    view.unmount()

    const media = stubMatchMedia(true)
    render(<Select aria-label="City" options={options} defaultOpen />)
    await waitFor(() => expect(popupOf('popover')).not.toBeNull())
    media.setMd(false)
    await waitFor(() => expect(popupOf('sheet')).not.toBeNull())
    expect(document.querySelector('[data-slot="popover"]')).toBeNull()
  })
})

describe('Select editable options and forms', () => {
  it('renders an inline labeled combobox, seeds and selects the committed label, and restores it on Escape', async () => {
    stubMatchMedia(false)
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
    const popup = await waitFor(() => popupOf('popover'))
    await waitFor(() => expect(input).toHaveFocus())
    expect(input).toHaveValue('Moscow')
    expect(input.selectionStart).toBe(0)
    expect(input.selectionEnd).toBe('Moscow'.length)
    expect(popup).not.toHaveAttribute('role', 'dialog')
    expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
    const listbox = listboxOf()
    expect(input.getAttribute('aria-controls')).toBe(listbox.id)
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

  it('creates a factory option only on Enter, passes trimmed input and submits committed hidden values only', async () => {
    stubMatchMedia(true)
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
          aria-label="City"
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
    const input = inputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    expect(screen.queryByRole('button', { name: 'Edit options' })).toBeNull()
    fireEvent.change(input, { target: { value: '  New   York  ' } })
    expect(createOption).not.toHaveBeenCalled()
    const create = document.querySelector('[data-slot="select-create-option"]')
    expect(create?.textContent).toBe('Create New   York')
    expect(create?.closest('[role="listbox"]')).not.toBeNull()
    expect(document.querySelector('[role="option"] button')).toBeNull()
    expect(new FormData(view.container.querySelector('form') as HTMLFormElement).has('city')).toBe(false)

    fireEvent.keyDown(input, { key: 'Enter' })
    expect(createOption).toHaveBeenCalledTimes(1)
    expect(createOption).toHaveBeenCalledWith('New   York')
    expect(onOptionsChange).toHaveBeenCalledWith([...options, { ...created, custom: true }])
    expect(onValueChange).toHaveBeenCalledWith(created.value)
    expect(input).not.toHaveAttribute('name')
  })

  it('uses the default Create option on click and persists local additions until remount', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const view = render(<Select aria-label="City" options={options} editable onValueChange={onValueChange} />)
    const input = inputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    fireEvent.change(input, { target: { value: '  New City  ' } })
    expect(document.querySelector('[data-slot="select-create-option"]')).toHaveTextContent('Create New City')
    fireEvent.click(document.querySelector('[data-slot="select-create-option"]') as HTMLElement)
    expect(onValueChange).toHaveBeenCalledWith('New City')
    expect(input).toHaveValue('New City')
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toHaveAttribute('data-state', 'closed'))

    fireEvent.click(input)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toHaveAttribute('data-state', 'open'))
    await waitFor(() => expect(document.querySelector('[data-slot="select-option"]')).toHaveTextContent('New City'))
    view.rerender(<Select aria-label="City" options={options.map((option) => ({ ...option }))} editable />)
    await waitFor(() => expect(document.querySelector('[data-slot="select-option"]')).toHaveTextContent('New City'))
  })

  it('shows the recreated label after deleting and creating a custom option with the same local value', async () => {
    stubMatchMedia(true)
    const createOption = vi.fn((input: string) => ({ value: 'id', label: input }))
    const view = render(<Select aria-label="City" options={options} editable createOption={createOption} />)
    const input = inputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).toBeInTheDocument())

    fireEvent.change(input, { target: { value: 'Alpha' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    await waitFor(() => expect(input).toHaveValue('Alpha'))

    fireEvent.click(input)
    await waitFor(() => expect(listboxOf()).toBeInTheDocument())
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

  it('reserves the Cell leading icon slot across Manage rows only when any custom option has an icon', async () => {
    stubMatchMedia(true)
    const view = render(
      <Select
        aria-label="City"
        options={[
          { value: 'icon', label: 'Icon option', custom: true, icon: <svg data-testid="manage-icon" /> },
          { value: 'plain', label: 'Plain option', custom: true },
        ]}
        editable
      />,
    )
    const input = inputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).toBeInTheDocument())
    fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
    const manageList = await waitFor(() => screen.getByRole('list', { name: 'Manage custom options' }))
    const rows = [...manageList.querySelectorAll<HTMLElement>('[role="listitem"]')]

    const iconSlots = rows.map((row) => row.querySelector<HTMLElement>('[data-slot="select-manage-icon"]'))
    expect(iconSlots[0]).toHaveAttribute('aria-hidden', 'true')
    expect(iconSlots[0]).toHaveClass(
      'flex',
      'size-icon-md',
      'shrink-0',
      'items-center',
      'justify-center',
      'text-muted-foreground',
      '[&_svg]:max-h-full',
      '[&_svg]:max-w-full',
    )
    expect(iconSlots[0]?.querySelector('[data-testid="manage-icon"]')).toBeInTheDocument()
    expect(iconSlots[1]).toHaveAttribute('aria-hidden', 'true')
    expect(iconSlots[1]).toBeEmptyDOMElement()
    expect(rows.every((row) => row.querySelector('[data-slot="cell-before"]') != null)).toBe(true)
  })

  it('shows only custom options in Manage options and clears a deleted selected value', async () => {
    stubMatchMedia(true)
    const selectedCustom: SelectOption = {
      value: 'mine',
      label: 'Personal city',
      description: 'Saved for this form',
      custom: true,
    }
    const remainingCustom: SelectOption = { value: 'saved', label: 'Saved city', custom: true }
    const onOptionsChange = vi.fn()
    const onValueChange = vi.fn()
    const view = render(
      <Select
        aria-label="City"
        options={[...options, selectedCustom, remainingCustom]}
        value="mine"
        editable
        onOptionsChange={onOptionsChange}
        onValueChange={onValueChange}
      />,
    )
    const input = inputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    expect(input).toHaveValue('Personal city')
    expect(screen.getByRole('button', { name: 'Edit options' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Delete option/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /Remove/ })).toBeNull()
    expect(document.querySelector('[data-slot="select-active-remove"]')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
    const manageList = await waitFor(() => screen.getByRole('list', { name: 'Manage custom options' }))
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(manageList.querySelectorAll('[role="listitem"]')).toHaveLength(2)
    expect(manageList).toHaveTextContent('Personal city')
    expect(manageList).toHaveTextContent('Saved city')
    expect(manageList).not.toHaveTextContent('Moscow')
    expect(manageList.querySelectorAll('[data-slot="cell-before"]')).toHaveLength(0)
    const heading = screen.getByText('Manage custom options')
    expect(heading).toHaveClass('text-size-caption-1', 'leading-caption-1', 'font-weight-2')
    expect(heading).not.toHaveClass('px-padding-control-sm')
    const rows = [...manageList.querySelectorAll<HTMLElement>('[role="listitem"]')]
    const selectedRow = rows[0]!
    const remainingRow = rows[1]!
    expect(selectedRow).toHaveAttribute('data-slot', 'select-manage-row')
    expect(selectedRow).toHaveClass(
      'min-h-control-md',
      'min-w-0',
      'text-size-subheadline-2',
      'leading-subheadline-2',
      'px-padding-control-sm',
    )
    expect(selectedRow).not.toHaveAttribute('tabindex')
    expect(selectedRow).not.toHaveAttribute('aria-pressed')
    expect(remainingRow).not.toHaveAttribute('tabindex')
    const label = selectedRow.querySelector('[data-slot="select-manage-label"]')
    expect(label).toHaveClass('block', 'min-w-0', 'truncate')
    const description = selectedRow.querySelector('[data-slot="select-manage-description"]')
    expect(description).toHaveClass('block', 'truncate')
    expect(description?.closest('[data-slot="caption"]')).toHaveClass('text-size-caption-1', 'leading-caption-1')
    const selectedDelete = screen.getByRole('button', { name: 'Delete option Personal city' })
    expect(selectedDelete).toHaveFocus()
    expect(selectedDelete.className).toContain('size-control-sm')
    expect(selectedDelete.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')

    fireEvent.click(selectedDelete)
    expect(onOptionsChange).toHaveBeenCalledTimes(1)
    expect(onOptionsChange).toHaveBeenLastCalledWith([...options, remainingCustom])
    expect(onValueChange).toHaveBeenCalledWith(null)
    view.rerender(
      <Select
        aria-label="City"
        options={[...options, remainingCustom]}
        value={null}
        editable
        onOptionsChange={onOptionsChange}
        onValueChange={onValueChange}
      />,
    )
    await waitFor(() => expect(screen.getByRole('button', { name: 'Delete option Saved city' })).toHaveFocus())

    fireEvent.click(screen.getByRole('button', { name: 'Delete option Saved city' }))
    expect(onOptionsChange).toHaveBeenCalledTimes(2)
    expect(onOptionsChange).toHaveBeenLastCalledWith(options)
    view.rerender(
      <Select
        aria-label="City"
        options={options}
        value={null}
        editable
        onOptionsChange={onOptionsChange}
        onValueChange={onValueChange}
      />,
    )
    await waitFor(() => expect(listboxOf()).toBeInTheDocument())
    await waitFor(() => expect(input).toHaveFocus())
    expect(screen.queryByRole('list', { name: 'Manage custom options' })).toBeNull()
    expect(screen.queryByRole('button', { name: /Delete option/ })).toBeNull()
    expect(input).toHaveValue('')
  })

  it('hands forward Tab from Edit options to native navigation after focusing the input tail', async () => {
    stubMatchMedia(true)
    const onBlur = vi.fn()
    const view = render(
      <>
        <Select
          aria-label="City"
          options={[...options, { value: 'mine', label: 'Personal city', custom: true }]}
          editable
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
    const input = inputOf(view.container)
    const next = screen.getByTestId('next-control')
    const later = screen.getByTestId('later-control')
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    const inputTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    fireEvent(input, inputTab)
    const edit = screen.getByRole('button', { name: 'Edit options' })
    expect(edit).toHaveFocus()
    expect(inputTab.defaultPrevented).toBe(true)
    expect(onBlur).not.toHaveBeenCalled()
    const shiftTab = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true })
    fireEvent(edit, shiftTab)
    expect(shiftTab.defaultPrevented).toBe(true)
    expect(input).toHaveFocus()
    const forwardTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    fireEvent(input, forwardTab)
    expect(edit).toHaveFocus()
    const popup = popupOf('popover')
    const exitTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    fireEvent(edit, exitTab)
    expect(exitTab.defaultPrevented).toBe(false)
    expect(input).toHaveFocus()
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(popup).toHaveAttribute('inert')
    expect(onBlur).not.toHaveBeenCalled()

    next.focus()
    later.focus()
    await new Promise<void>((resolve) => window.setTimeout(resolve, 0))
    expect(later).toHaveFocus()
    expect(onBlur).toHaveBeenCalledTimes(1)

    input.focus()
    await waitFor(() => expect(listboxOf()).toBeInTheDocument())
    expect(popupOf('popover')).not.toHaveAttribute('inert')
  })

  it('hands forward Tab from Manage Done to native navigation after focusing the input tail', async () => {
    stubMatchMedia(true)
    const onBlur = vi.fn()
    const view = render(
      <>
        <Select
          aria-label="City"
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
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
    const done = await waitFor(() => screen.getByRole('button', { name: 'Done' }))
    done.focus()
    const popup = popupOf('popover')
    const exitTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    fireEvent(done, exitTab)
    expect(exitTab.defaultPrevented).toBe(false)
    expect(input).toHaveFocus()
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(popup).toHaveAttribute('inert')
    next.focus()
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('keeps native Tab exit scoped inside an ancestor Sheet', async () => {
    stubMatchMedia(true)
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
    await waitFor(() => expect(screen.getByRole('button', { name: 'Edit options' })).toBeInTheDocument())
    const edit = screen.getByRole('button', { name: 'Edit options' })
    const popup = popupOf('popover')
    const exitTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    fireEvent(edit, exitTab)
    expect(exitTab.defaultPrevented).toBe(false)
    expect(input).toHaveFocus()
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(popup).toHaveAttribute('inert')
    expect(screen.getByRole('dialog', { name: 'Preferences' })).toBeInTheDocument()
    next.focus()
    expect(next).toHaveFocus()
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('returns to the input from Done or Escape in Manage options', async () => {
    stubMatchMedia(true)
    const view = render(
      <Select
        aria-label="City"
        options={[...options, { value: 'mine', label: 'Personal city', custom: true }]}
        editable
      />,
    )
    const input = inputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
    const done = await waitFor(() => screen.getByRole('button', { name: 'Done' }))
    fireEvent.click(done)
    await waitFor(() => expect(input).toHaveFocus())
    expect(listboxOf()).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Manage custom options' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
    const deleteButton = await waitFor(() => screen.getByRole('button', { name: 'Delete option Personal city' }))
    fireEvent.keyDown(deleteButton, { key: 'Tab', shiftKey: true })
    await waitFor(() => expect(input).toHaveFocus())
    expect(listboxOf()).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Manage custom options' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
    const escapeButton = await waitFor(() => screen.getByRole('button', { name: 'Delete option Personal city' }))
    fireEvent.keyDown(escapeButton, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toBeNull())
    expect(input).toHaveFocus()
  })

  it('deletes an uncontrolled created option and clears its committed form value', async () => {
    stubMatchMedia(true)
    const onValueChange = vi.fn()
    const view = render(
      <form>
        <Select aria-label="City" name="city" options={options} editable onValueChange={onValueChange} />
      </form>,
    )
    const input = inputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    fireEvent.change(input, { target: { value: 'Personal city' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onValueChange).toHaveBeenCalledWith('Personal city')
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toHaveAttribute('data-state', 'closed'))

    fireEvent.click(input)
    await waitFor(() => expect(document.querySelector('[data-slot="popover"]')).toHaveAttribute('data-state', 'open'))
    fireEvent.click(screen.getByRole('button', { name: 'Edit options' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Delete option Personal city' }))

    expect(onValueChange).toHaveBeenLastCalledWith(null)
    await waitFor(() => expect(listboxOf()).toBeInTheDocument())
    await waitFor(() => expect(input).toHaveFocus())
    expect(input).toHaveValue('')
    expect(new FormData(view.container.querySelector('form') as HTMLFormElement).has('city')).toBe(false)
  })

  it('keeps disabled duplicates visible through a custom filter and blocks Create and selection', async () => {
    stubMatchMedia(true)
    const onOptionsChange = vi.fn()
    const onValueChange = vi.fn()
    const duplicate: SelectOption = { value: 'nyc', label: 'New York', disabled: true }
    const view = render(
      <Select
        aria-label="City"
        options={[...options, duplicate]}
        editable
        filterOption={() => false}
        onOptionsChange={onOptionsChange}
        onValueChange={onValueChange}
      />,
    )
    const input = inputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    fireEvent.change(input, { target: { value: 'nyc' } })
    expect(screen.getByRole('option', { name: 'New York' })).toHaveAttribute('aria-disabled', 'true')
    expect(document.querySelector('[data-slot="select-create-option"]')).toBeNull()
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onOptionsChange).not.toHaveBeenCalled()
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('reuses factory collisions and throws on invalid results before callbacks', async () => {
    stubMatchMedia(true)
    const onOptionsChange = vi.fn()
    const onValueChange = vi.fn()
    const view = render(
      <Select
        aria-label="City"
        options={options}
        editable
        createOption={() => ({ value: 'spb', label: 'Custom label' })}
        onOptionsChange={onOptionsChange}
        onValueChange={onValueChange}
      />,
    )
    const input = inputOf(view.container)
    input.focus()
    await waitFor(() => expect(listboxOf()).not.toBeNull())
    fireEvent.change(input, { target: { value: 'brand new' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onOptionsChange).not.toHaveBeenCalled()
    expect(onValueChange).toHaveBeenCalledWith('spb')
    view.unmount()

    for (const result of [
      { value: '', label: 'Label' },
      { value: 'value', label: '' },
      { value: 'value', label: 'Label', disabled: false },
    ]) {
      const change = vi.fn()
      const select = render(
        <Select
          aria-label="City"
          options={options}
          editable
          createOption={() => result as never}
          onOptionsChange={change}
        />,
      )
      const editableInput = inputOf(select.container)
      editableInput.focus()
      await waitFor(() => expect(listboxOf()).not.toBeNull())
      fireEvent.change(editableInput, { target: { value: 'new value' } })
      const errors: unknown[] = []
      const captureError = (event: ErrorEvent) => {
        event.preventDefault()
        errors.push(event.error)
      }
      window.addEventListener('error', captureError)
      fireEvent.keyDown(editableInput, { key: 'Enter' })
      await waitFor(() => expect(errors[0]).toBeInstanceOf(TypeError))
      window.removeEventListener('error', captureError)
      expect(change).not.toHaveBeenCalled()
      select.unmount()
    }
  })

  it('submits one hidden input by name only when enabled and non-null, and clears it with the value', () => {
    const view = render(<Select aria-label="City" options={options} name="city" />)
    expect(view.container.querySelector('input[type="hidden"]')).toBeNull()
    view.rerender(<Select aria-label="City" options={options} name="city" value="msk" />)
    const hidden = view.container.querySelector<HTMLInputElement>('input[type="hidden"][data-slot="select-value"]')
    expect(hidden?.name).toBe('city')
    expect(hidden?.value).toBe('msk')
    expect(hidden?.hasAttribute('required')).toBe(false)
    expect(hidden?.hasAttribute('pattern')).toBe(false)
    view.rerender(<Select aria-label="City" options={options} name="city" value="msk" disabled />)
    expect(view.container.querySelector('input[type="hidden"]')).toBeNull()
    view.rerender(<Select aria-label="City" options={options} value="msk" />)
    expect(view.container.querySelector('input[type="hidden"]')).toBeNull()
    view.rerender(<Select aria-label="City" options={options} name="city" value={null} />)
    expect(view.container.querySelector('input[type="hidden"]')).toBeNull()
  })

  it('handles external removal and reorder through generic props and raw fallback', () => {
    const reordered = [options[1]!, options[0]!, options[3]!]
    const view = render(<Select aria-label="City" options={options} value="msk" />)
    expect(view.container.querySelector('[data-slot="select-value-label"]')).toHaveTextContent('Moscow')
    view.rerender(<Select aria-label="City" options={reordered} value="msk" />)
    expect(view.container.querySelector('[data-slot="select-value-label"]')).toHaveTextContent('Moscow')
    view.rerender(<Select aria-label="City" options={reordered} value="kzn" />)
    expect(view.container.querySelector('[data-slot="select-raw-value"]')).toHaveTextContent('kzn')
  })

  it('emits composite blur once when focus leaves field and popup and not on internal focus moves', async () => {
    stubMatchMedia(true)
    const onBlur = vi.fn()
    const onFocus = vi.fn()
    const view = render(<Select aria-label="City" options={options} onBlur={onBlur} onFocus={onFocus} />)
    const trigger = triggerOf(view.container)
    trigger.focus()
    fireEvent.click(trigger)
    const listbox = await waitFor(() => listboxOf())
    await waitFor(() => expect(listbox).toHaveFocus())
    expect(onBlur).not.toHaveBeenCalled()
    fireEvent.blur(listbox, { relatedTarget: document.body })
    expect(onBlur).toHaveBeenCalledTimes(1)
    fireEvent.blur(trigger, { relatedTarget: document.body })
    expect(onBlur).toHaveBeenCalledTimes(2)
    expect(onFocus).toHaveBeenCalledTimes(1)
  })

  it('keeps caller click cancellation and disabled trigger behavior', async () => {
    stubMatchMedia(false)
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
    const view = render(<Select aria-label="City" options={options} onClick={onClick} />)
    fireEvent.click(triggerOf(view.container))
    expect(onClick).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(document.querySelector('[data-slot="sheet"]')).toBeNull())

    const disabled = render(<Select aria-label="City" options={options} disabled name="city" value="msk" />)
    const trigger = triggerOf(disabled.container)
    expect(trigger).toBeDisabled()
    fireEvent.click(trigger)
    expect(document.querySelector('[data-slot="sheet"]')).toBeNull()
    expect(disabled.container.querySelector('input[type="hidden"]')).toBeNull()
  })
})

describe('Select layout and FormData', () => {
  it.each(['sm', 'md', 'lg'] as const)('keeps deterministic icon padding at %s with before and after', (size) => {
    const view = render(<Select aria-label="City" options={options} size={size} before="Pin" after="More" />)
    const trigger = triggerOf(view.container)
    expect(trigger.className).toContain(
      `ps-[calc(var(--minis-padding-control-${size})+var(--minis-size-icon-${size})+var(--minis-gap-control-${size}))]`,
    )
    expect(trigger.className).toContain(
      `pe-[calc(var(--minis-padding-control-${size})+var(--minis-size-icon-${size})+var(--minis-size-icon-${size})+var(--minis-gap-control-${size})+var(--minis-gap-control-${size}))]`,
    )
    expect(view.container.querySelector('[data-slot="select-after"]')?.className).toContain(`[&_svg]:size-icon-${size}`)
  })

  it('submits the selected value with native FormData when enabled and skips empty values', () => {
    const filled = render(
      <form>
        <Select aria-label="City" options={options} name="city" value="msk" />
      </form>,
    )
    const form = filled.container.querySelector('form') as HTMLFormElement
    expect(new FormData(form).get('city')).toBe('msk')
    expect(form.checkValidity()).toBe(true)

    const empty = render(
      <form>
        <Select aria-label="City" options={options} name="city" value={null} />
      </form>,
    )
    const emptyForm = empty.container.querySelector('form') as HTMLFormElement
    expect(new FormData(emptyForm).has('city')).toBe(false)
  })
})

describe('Select rendering contract', () => {
  it('keeps the chevron end padding in the recipe defaults', () => {
    expect(selectVariants({ size: 'md' })).toContain(
      'pe-[calc(var(--minis-padding-control-md)+var(--minis-size-icon-md)+var(--minis-gap-control-md))]',
    )
    const props: SelectProps = { options, 'aria-label': 'City' }
    expect(props.options).toHaveLength(4)
  })

  it('branches the public native ref and event types with editable mode', () => {
    const buttonRef = (node: HTMLButtonElement | null) => void node
    const inputRef = (node: HTMLInputElement | null) => void node
    const buttonProps: SelectProps = {
      options,
      ref: buttonRef,
      onClick: (event) => {
        const button: HTMLButtonElement = event.currentTarget
        void button
      },
    }
    const inputProps: SelectProps = {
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

    // @ts-expect-error editable Select forwards its ref to an HTMLInputElement
    const wrongRefProps: SelectProps = {
      options,
      editable: true,
      ref: buttonRef,
    }
    void wrongRefProps

    // @ts-expect-error createOption is available only in editable mode
    const wrongCreateProps: SelectProps = {
      options,
      createOption: (input: string) => ({ value: input, label: input }),
    }
    void wrongCreateProps

    // @ts-expect-error editable Select displays its selected label or raw value
    const wrongRenderValueProps: SelectProps = {
      options,
      editable: true,
      renderValue: (option: SelectOption) => option.label,
    }
    void wrongRenderValueProps
  })
})
