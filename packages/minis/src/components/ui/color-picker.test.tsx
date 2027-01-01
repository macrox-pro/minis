import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { stubMatchMedia } from '../../testing/media'
import { ColorPicker } from './color-picker'
import { Field } from './field'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function triggerOf(container: HTMLElement): HTMLButtonElement {
  const trigger = container.querySelector<HTMLButtonElement>('[data-slot="color-picker"]')
  expect(trigger).not.toBeNull()
  return trigger as HTMLButtonElement
}

function hiddenInputOf(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>('input[type="hidden"]')
  expect(input).not.toBeNull()
  return input as HTMLInputElement
}

function nativeColorOf(dialog: HTMLElement): HTMLInputElement {
  const input = dialog.querySelector<HTMLInputElement>('input[type="color"]')
  expect(input).not.toBeNull()
  return input as HTMLInputElement
}

function sliderOf(_dialog: HTMLElement, name: 'Red' | 'Green' | 'Blue'): HTMLInputElement {
  return screen.getByRole('slider', { name }) as HTMLInputElement
}

function hexInputOf(_dialog: HTMLElement): HTMLInputElement {
  return screen.getByRole('textbox', { name: 'Hex' }) as HTMLInputElement
}

async function openPicker(container: HTMLElement, name = 'Choose color'): Promise<HTMLElement> {
  fireEvent.click(triggerOf(container))
  const dialog = await screen.findByRole('dialog', { name })
  await act(async () => {})
  return dialog
}

function fieldIds() {
  return {
    description: (document.querySelector('[data-slot="field-description"]') as HTMLElement | null)?.id,
    error: (document.querySelector('[data-slot="field-error"]') as HTMLElement | null)?.id,
  }
}

describe('ColorPicker', () => {
  it('accepts per-picker labels for the dialog and every editor control', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const { container } = render(
      <ColorPicker
        dialogTitle="Color settings"
        labels={{
          pickColor: 'Native color',
          red: 'Red channel',
          green: 'Green channel',
          blue: 'Blue channel',
          hex: 'Hex code',
          hexDescription: 'Six hexadecimal digits.',
          hexError: 'Enter six hexadecimal digits.',
          done: 'Finish color editing',
        }}
      />,
    )
    const dialog = await openPicker(container, 'Color settings')

    expect(screen.getByLabelText('Native color')).toBe(nativeColorOf(dialog))
    expect(screen.getByRole('slider', { name: 'Red channel' })).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: 'Green channel' })).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: 'Blue channel' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Hex code' })).toHaveAttribute('aria-describedby')
    expect(screen.getByText('Six hexadecimal digits.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Finish color editing' })).toBeInTheDocument()

    fireEvent.change(screen.getByRole('textbox', { name: 'Hex code' }), { target: { value: '#ff' } })
    expect(screen.getByText('Enter six hexadecimal digits.')).toBeInTheDocument()
  })

  it('edits and round-trips colors through every control', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const onValueChange = vi.fn()
    const { container } = render(<ColorPicker onValueChange={onValueChange} />)
    const trigger = triggerOf(container)
    const swatch = trigger.querySelector('[data-slot="color-picker-swatch"]') as HTMLElement
    const hidden = hiddenInputOf(container)
    expect(trigger).toHaveTextContent('#000000')
    expect(swatch).toHaveAttribute('aria-hidden', 'true')
    expect(hidden).toHaveValue('#000000')
    expect(onValueChange).not.toHaveBeenCalled()

    const dialog = await openPicker(container)
    expect(dialog).toHaveAttribute('data-slot', 'popover')
    const nativeColor = nativeColorOf(dialog)
    await waitFor(() => expect(nativeColor).toHaveFocus())
    expect(nativeColor).toHaveValue('#000000')
    expect(screen.getByLabelText('Pick color')).toBe(nativeColor)
    expect(sliderOf(dialog, 'Red')).toHaveValue('0')
    expect(sliderOf(dialog, 'Green')).toHaveValue('0')
    expect(sliderOf(dialog, 'Blue')).toHaveValue('0')
    expect(hexInputOf(dialog)).toHaveValue('#000000')

    fireEvent.change(nativeColor, { target: { value: '#ff0000' } })
    expect(onValueChange).toHaveBeenLastCalledWith('#FF0000')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(trigger).toHaveTextContent('#FF0000')
    expect(swatch).toHaveStyle({ backgroundColor: 'rgb(255, 0, 0)' })
    expect(hidden).toHaveValue('#FF0000')
    expect(nativeColor).toHaveValue('#ff0000')
    expect(sliderOf(dialog, 'Red')).toHaveValue('255')
    expect(sliderOf(dialog, 'Green')).toHaveValue('0')
    expect(sliderOf(dialog, 'Blue')).toHaveValue('0')
    expect(hexInputOf(dialog)).toHaveValue('#FF0000')

    fireEvent.change(sliderOf(dialog, 'Red'), { target: { value: '0' } })
    expect(onValueChange).toHaveBeenLastCalledWith('#000000')
    expect(onValueChange).toHaveBeenCalledTimes(2)
    expect(trigger).toHaveTextContent('#000000')
    expect(hidden).toHaveValue('#000000')

    fireEvent.change(hexInputOf(dialog), { target: { value: '00ffff' } })
    expect(onValueChange).toHaveBeenLastCalledWith('#00FFFF')
    expect(onValueChange).toHaveBeenCalledTimes(3)
    expect(trigger).toHaveTextContent('#00FFFF')
    expect(hidden).toHaveValue('#00FFFF')
    expect(nativeColor).toHaveValue('#00ffff')
    expect(sliderOf(dialog, 'Red')).toHaveValue('0')
    expect(sliderOf(dialog, 'Green')).toHaveValue('255')
    expect(sliderOf(dialog, 'Blue')).toHaveValue('255')
    expect(hexInputOf(dialog)).toHaveValue('#00FFFF')

    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(trigger).toHaveFocus()
    expect(onValueChange).toHaveBeenCalledTimes(3)
    expect(hidden).toHaveValue('#00FFFF')
  })

  it('accepts external values case-insensitively and falls back to black for malformed input without callbacks', () => {
    const onValueChange = vi.fn()
    const view = render(<ColorPicker value="#a1b2c3" onValueChange={onValueChange} />)
    expect(triggerOf(view.container)).toHaveTextContent('#A1B2C3')
    expect(hiddenInputOf(view.container)).toHaveValue('#A1B2C3')
    expect(onValueChange).not.toHaveBeenCalled()

    view.rerender(<ColorPicker value="#00FF00" onValueChange={onValueChange} />)
    expect(triggerOf(view.container)).toHaveTextContent('#00FF00')
    expect(onValueChange).not.toHaveBeenCalled()

    view.rerender(<ColorPicker value="not-a-color" onValueChange={onValueChange} />)
    expect(triggerOf(view.container)).toHaveTextContent('#000000')
    expect(hiddenInputOf(view.container)).toHaveValue('#000000')
    expect(onValueChange).not.toHaveBeenCalled()

    const defaulted = render(<ColorPicker defaultValue="#ff0000" />)
    expect(triggerOf(defaulted.container)).toHaveTextContent('#FF0000')
    const malformed = render(<ColorPicker defaultValue="oops" />)
    expect(triggerOf(malformed.container)).toHaveTextContent('#000000')
  })

  it('keeps invalid hex as an editable draft and discards it on blur or close', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const onValueChange = vi.fn()
    const { container } = render(
      <fieldset>
        <ColorPicker name="accent" onValueChange={onValueChange} />
      </fieldset>,
    )
    const hidden = hiddenInputOf(container)
    let dialog = await openPicker(container)
    let hex = hexInputOf(dialog)
    const hint = screen.getByText('6 hex digits, optional #.')
    const hexError = 'Enter 6 hex digits (for example #2563EB).'
    fireEvent.change(hex, { target: { value: '#ff' } })
    expect(hex).toHaveValue('#ff')
    expect(hex).toHaveAttribute('aria-invalid', 'true')
    const error = screen.getByText(hexError)
    expect(error).toHaveAttribute('data-slot', 'field-error')
    expect(hex.getAttribute('aria-describedby')).toContain(hint.id)
    expect(hex.getAttribute('aria-describedby')).toContain(error.id)
    expect(hidden).toHaveValue('#000000')
    expect(triggerOf(container)).toHaveTextContent('#000000')
    expect(onValueChange).not.toHaveBeenCalled()

    fireEvent.blur(hex)
    expect(hex).toHaveValue('#000000')
    expect(hex).not.toHaveAttribute('aria-invalid')
    expect(document.querySelector('[data-slot="field-error"]')).toBeNull()
    expect(hex.getAttribute('aria-describedby')).toBe(hint.id)
    expect(screen.getByText(hexError)).toHaveAttribute('aria-hidden', 'true')
    expect(hidden).toHaveValue('#000000')
    expect(triggerOf(container)).toHaveTextContent('#000000')
    expect(onValueChange).not.toHaveBeenCalled()

    fireEvent.change(hex, { target: { value: 'zzzzzz' } })
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    dialog = await openPicker(container)
    hex = hexInputOf(dialog)
    expect(hex).toHaveValue('#000000')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(hidden).toHaveValue('#000000')

    fireEvent.change(hex, { target: { value: '#12' } })
    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await openPicker(container)
    expect(hexInputOf(screen.getByRole('dialog', { name: 'Choose color' }))).toHaveValue('#000000')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('restores the canonical value on controlled refusal and discards drafts independently of the hidden input', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const onValueChange = vi.fn()
    const view = render(<ColorPicker value="#000000" name="accent" onValueChange={onValueChange} />)
    const dialog = await openPicker(view.container)
    const hex = hexInputOf(dialog)
    fireEvent.change(hex, { target: { value: '#00ff00' } })
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith('#00FF00')
    expect(hex).toHaveValue('#000000')
    expect(hiddenInputOf(view.container)).toHaveValue('#000000')
    expect(triggerOf(view.container)).toHaveTextContent('#000000')
    expect(sliderOf(dialog, 'Red')).toHaveValue('0')

    fireEvent.change(sliderOf(dialog, 'Red'), { target: { value: '11' } })
    expect(onValueChange).toHaveBeenCalledTimes(2)
    expect(onValueChange).toHaveBeenLastCalledWith('#0B0000')
    expect(sliderOf(dialog, 'Red')).toHaveValue('0')
    expect(hex).toHaveValue('#000000')

    view.rerender(<ColorPicker value="#00FF00" name="accent" onValueChange={onValueChange} />)
    expect(triggerOf(view.container)).toHaveTextContent('#00FF00')
    expect(hiddenInputOf(view.container)).toHaveValue('#00FF00')
    expect(nativeColorOf(dialog)).toHaveValue('#00ff00')
    expect(sliderOf(dialog, 'Green')).toHaveValue('255')

    fireEvent.change(hex, { target: { value: 'nope' } })
    expect(hex).toHaveValue('nope')
    expect(hex).toHaveAttribute('aria-invalid', 'true')
    expect(hiddenInputOf(view.container)).toHaveValue('#00FF00')
    expect(onValueChange).toHaveBeenCalledTimes(2)
  })

  it('submits a canonical hidden value unless disabled, and disabling closes an open editor', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const onValueChange = vi.fn()
    const view = render(
      <form>
        <ColorPicker name="accent" defaultValue="#ff0000" onValueChange={onValueChange} />
      </form>,
    )
    const form = view.container.querySelector('form') as HTMLFormElement
    const hidden = hiddenInputOf(view.container)
    expect(Array.from(new FormData(form))).toEqual([['accent', '#FF0000']])
    expect(hidden).not.toHaveAttribute('id')
    expect(hidden).not.toHaveAttribute('aria-describedby')
    expect(hidden).not.toHaveAttribute('aria-invalid')

    const dialog = await openPicker(view.container)
    expect(dialog).toBeInTheDocument()
    view.rerender(
      <form>
        <ColorPicker name="accent" defaultValue="#ff0000" disabled onValueChange={onValueChange} />
      </form>,
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(triggerOf(view.container)).toBeDisabled()
    expect(hidden).toBeDisabled()
    expect(Array.from(new FormData(form))).toEqual([])
    fireEvent.click(triggerOf(view.container))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onValueChange).not.toHaveBeenCalled()

    view.rerender(
      <form>
        <ColorPicker name="accent" defaultValue="#ff0000" onValueChange={onValueChange} />
      </form>,
    )
    expect(new FormData(form).get('accent')).toBe('#FF0000')
    await openPicker(view.container)
  })

  it('isolates the outer Field association on the trigger and labels all inner controls', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const { container } = render(
      <Field label="Accent color" description="Used for buttons" error="Required">
        <ColorPicker name="accent" defaultValue="#123456" />
      </Field>,
    )
    const trigger = triggerOf(container)
    const label = container.querySelector('label') as HTMLLabelElement
    expect(label.htmlFor).toBe(trigger.id)
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    const outerIds = fieldIds()
    expect(outerIds.description).toBeTruthy()
    expect(outerIds.error).toBeTruthy()
    const describedBy = trigger.getAttribute('aria-describedby') as string
    expect(describedBy).toContain(outerIds.description!)
    expect(describedBy).toContain(outerIds.error!)

    const hidden = hiddenInputOf(container)
    expect(hidden).not.toHaveAttribute('id')
    expect(hidden).not.toHaveAttribute('aria-describedby')
    expect(hidden).not.toHaveAttribute('aria-invalid')

    const dialog = await openPicker(container)
    const nativeColor = nativeColorOf(dialog)
    expect(nativeColor).not.toHaveAttribute('id', trigger.id)
    expect(nativeColor).not.toHaveAttribute('aria-invalid')
    const nativeIds = {
      description: nativeColor.getAttribute('aria-describedby') ?? '',
      error: nativeColor.getAttribute('aria-invalid'),
    }
    expect(nativeIds.description).not.toContain(outerIds.description!)
    expect(nativeIds.description).not.toContain(outerIds.error!)
    expect(nativeIds.error).toBeNull()
    const pickColorLabel = screen.getByText('Pick color').closest('label') as HTMLLabelElement
    expect(pickColorLabel.htmlFor).toBe(nativeColor.id)

    for (const name of ['Red', 'Green', 'Blue'] as const) {
      const slider = sliderOf(dialog, name)
      expect(slider).not.toHaveAttribute('id', trigger.id)
      expect(slider).not.toHaveAttribute('aria-describedby')
      expect(slider).not.toHaveAttribute('aria-invalid')
      const sliderLabel = screen.getByText(name, { selector: 'label' }) as HTMLLabelElement
      expect(sliderLabel.htmlFor).toBe(slider.id)
    }

    const hex = hexInputOf(dialog)
    expect(hex).not.toHaveAttribute('id', trigger.id)
    expect(hex).not.toHaveAttribute('aria-invalid')
    const hexLabel = screen.getByText('Hex', { selector: 'label' }) as HTMLLabelElement
    expect(hexLabel.htmlFor).toBe(hex.id)
    const hexDescribedBy = hex.getAttribute('aria-describedby') as string
    expect(hexDescribedBy).toBeTruthy()
    expect(hexDescribedBy).not.toContain(outerIds.description!)
    expect(hexDescribedBy).not.toContain(outerIds.error!)
    const outerField = container.querySelector('[data-slot="field"]') as HTMLElement
    const outerDescription = outerField.querySelector('[data-slot="field-description"]') as HTMLElement
    const outerError = outerField.querySelector('[data-slot="field-error"]') as HTMLElement
    expect(hexDescribedBy).not.toContain(outerDescription.id)
    expect(hexDescribedBy).not.toContain(outerError.id)

    fireEvent.change(hex, { target: { value: 'bad' } })
    expect(hex).toHaveAttribute('aria-invalid', 'true')
    const invalidDescribedBy = hex.getAttribute('aria-describedby') as string
    expect(invalidDescribedBy).toContain(hexDescribedBy)
    expect(screen.getByText('6 hex digits, optional #.')).toBeInTheDocument()
    expect(screen.getByText('Enter 6 hex digits (for example #2563EB).')).toBeInTheDocument()
    expect(document.querySelectorAll('[data-slot="field-error"]')).toHaveLength(2)

    const done = screen.getByRole('button', { name: 'Done' }) as HTMLButtonElement
    expect(done).not.toHaveAttribute('id', trigger.id)
    expect(done).not.toHaveAttribute('aria-describedby')
    expect(done).not.toHaveAttribute('aria-invalid')
  })

  it('steps each RGB channel by one through native range inputs', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const onValueChange = vi.fn()
    const { container } = render(<ColorPicker onValueChange={onValueChange} />)
    const dialog = await openPicker(container)
    for (const name of ['Red', 'Green', 'Blue'] as const) {
      const slider = sliderOf(dialog, name)
      expect(slider).toHaveAttribute('type', 'range')
      expect(slider).toHaveAttribute('min', '0')
      expect(slider).toHaveAttribute('max', '255')
      expect(slider).toHaveAttribute('step', '1')
    }
    fireEvent.change(sliderOf(dialog, 'Red'), { target: { value: '11' } })
    expect(onValueChange).toHaveBeenLastCalledWith('#0B0000')
    fireEvent.change(sliderOf(dialog, 'Green'), { target: { value: '22' } })
    expect(onValueChange).toHaveBeenLastCalledWith('#0B1600')
    fireEvent.change(sliderOf(dialog, 'Blue'), { target: { value: '33' } })
    expect(onValueChange).toHaveBeenLastCalledWith('#0B1621')
    expect(onValueChange).toHaveBeenCalledTimes(3)
    expect(hiddenInputOf(container)).toHaveValue('#0B1621')
  })

  it.each([
    { name: 'wide Popover', md: true, outside: 'popover' },
    { name: 'narrow Sheet', md: false, outside: 'sheet' },
  ] as const)(
    'opens with a custom dialog label, closes by Escape/Done/outside and returns focus ($name)',
    async ({ md, outside }) => {
      stubMatchMedia({ md, reducedMotion: true })
      const { container } = render(<ColorPicker dialogTitle="Pick accent" />)
      const trigger = triggerOf(container)
      let dialog = await openPicker(container, 'Pick accent')
      if (md) expect(dialog).toHaveAttribute('aria-label', 'Pick accent')
      else {
        expect(document.querySelector('[data-slot="sheet-title"]')).toHaveTextContent('Pick accent')
        expect(document.querySelector('[data-slot="sheet-title"]')).toBeVisible()
      }
      await waitFor(() => expect(nativeColorOf(dialog)).toHaveFocus())
      fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(trigger).toHaveFocus()

      dialog = await openPicker(container, 'Pick accent')
      await waitFor(() => expect(nativeColorOf(dialog)).toHaveFocus())
      if (outside === 'popover') {
        fireEvent.pointerDown(document.body)
      } else {
        const backdrop = document.querySelector('[data-slot="sheet-backdrop"]') as HTMLElement
        fireEvent.mouseDown(backdrop)
      }
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(trigger).toHaveFocus()

      dialog = await openPicker(container, 'Pick accent')
      await waitFor(() => expect(nativeColorOf(dialog)).toHaveFocus())
      fireEvent.click(screen.getByRole('button', { name: 'Done' }))
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(trigger).toHaveFocus()
    },
  )

  it('forwards the trigger ref and lets a caller onClick cancel opening', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const ref = createRef<HTMLButtonElement>()
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
    const { container } = render(<ColorPicker ref={ref} onClick={onClick} />)
    const trigger = triggerOf(container)
    expect(ref.current).toBe(trigger)
    fireEvent.click(trigger)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('supports controlled open state and defaultOpen without firing value callbacks', async () => {
    stubMatchMedia({ md: true, reducedMotion: true })
    const onOpenChange = vi.fn()
    const onValueChange = vi.fn()
    const view = render(<ColorPicker open={false} onOpenChange={onOpenChange} onValueChange={onValueChange} />)
    fireEvent.click(triggerOf(view.container))
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    expect(screen.queryByRole('dialog')).toBeNull()

    view.rerender(<ColorPicker open onOpenChange={onOpenChange} onValueChange={onValueChange} />)
    const dialog = await screen.findByRole('dialog', { name: 'Choose color' })
    await act(async () => {})
    await waitFor(() => expect(nativeColorOf(dialog)).toHaveFocus())
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(onValueChange).not.toHaveBeenCalled()
    view.unmount()

    const defaultOpen = render(<ColorPicker defaultOpen />)
    await screen.findByRole('dialog', { name: 'Choose color' })
    expect(defaultOpen.container.querySelector('input[type="hidden"]')).toHaveValue('#000000')
  })
})
