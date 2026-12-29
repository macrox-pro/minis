import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { renderWithHostBack } from '../../testing/host-back'
import { Tooltip } from './tooltip'

function renderTooltip(overrides: Partial<Parameters<typeof Tooltip>[0]> = {}) {
  return render(
    <Tooltip
      trigger={
        <button type="button" data-testid="trigger">
          Info
        </button>
      }
      content="Hint"
      {...overrides}
    />,
  )
}

describe('Tooltip', () => {
  it('opens on mouse hover and focus', async () => {
    const onOpenChange = vi.fn()
    const { getByTestId, getByRole, queryByRole } = renderTooltip({ onOpenChange })
    const trigger = getByTestId('trigger')

    fireEvent.mouseEnter(trigger)
    await waitFor(() => expect(getByRole('tooltip')).toHaveTextContent('Hint'))
    expect(onOpenChange).toHaveBeenCalledWith(true)

    fireEvent.mouseLeave(trigger)
    await waitFor(() => expect(queryByRole('tooltip')).toBeNull())

    fireEvent.focus(trigger)
    await waitFor(() => expect(getByRole('tooltip')).toHaveTextContent('Hint'))
  })

  it('ignores a touch pointer', async () => {
    const { getByTestId, queryByRole } = renderTooltip()
    const trigger = getByTestId('trigger')

    // The hover interaction reads the pointer type from pointer events.
    fireEvent.pointerDown(trigger, { pointerType: 'touch' })
    fireEvent.pointerEnter(trigger, { pointerType: 'touch' })
    fireEvent.mouseEnter(trigger)

    expect(queryByRole('tooltip')).toBeNull()
  })

  it('closes on trigger click, Escape, and outside press', async () => {
    const { getByTestId, getByRole, queryByRole } = renderTooltip()
    const trigger = getByTestId('trigger')

    fireEvent.mouseEnter(trigger)
    await waitFor(() => expect(getByRole('tooltip')).toBeInTheDocument())

    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(queryByRole('tooltip')).toBeNull())

    fireEvent.mouseLeave(trigger)
    fireEvent.focus(trigger)
    await waitFor(() => expect(getByRole('tooltip')).toBeInTheDocument())

    fireEvent.click(trigger)
    await waitFor(() => expect(queryByRole('tooltip')).toBeNull())

    fireEvent.mouseLeave(trigger)
    fireEvent.focus(trigger)
    await waitFor(() => expect(getByRole('tooltip')).toBeInTheDocument())

    fireEvent.pointerDown(document.body)
    await waitFor(() => expect(queryByRole('tooltip')).toBeNull())
  })

  it('calls onOpenChange once per change', async () => {
    const onOpenChange = vi.fn()
    const { getByTestId, getByRole, queryByRole } = renderTooltip({ onOpenChange })
    const trigger = getByTestId('trigger')

    fireEvent.mouseEnter(trigger)
    await waitFor(() => expect(getByRole('tooltip')).toBeInTheDocument())
    fireEvent.mouseLeave(trigger)
    await waitFor(() => expect(queryByRole('tooltip')).toBeNull())

    expect(onOpenChange).toHaveBeenCalledTimes(2)
    expect(onOpenChange).toHaveBeenNthCalledWith(1, true)
    expect(onOpenChange).toHaveBeenNthCalledWith(2, false)
  })

  it('links the trigger with aria-describedby', async () => {
    const { getByTestId, getByRole } = renderTooltip()
    const trigger = getByTestId('trigger')

    fireEvent.mouseEnter(trigger)
    await waitFor(() => expect(getByRole('tooltip')).toBeInTheDocument())

    const describedBy = trigger.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()
    expect(getByRole('tooltip')).toHaveAttribute('id', describedBy as string)
  })

  it('keeps the positioning transform on the outer element', async () => {
    const { getByTestId, getByRole } = renderTooltip()
    fireEvent.mouseEnter(getByTestId('trigger'))
    const tooltip = await waitFor(() => {
      const el = getByRole('tooltip')
      expect(el).toBeInTheDocument()
      return el as HTMLElement
    })

    expect(tooltip.getAttribute('data-slot')).toBe('tooltip')
    expect(tooltip.style.transform).toMatch(/translate/)
    expect(tooltip.querySelector('[data-slot="tooltip-content"]')).not.toBeNull()
    expect(tooltip.querySelector('[data-slot="tooltip-content"]')?.className).toContain('minis-motion-float')
    expect(tooltip.className).not.toContain('minis-motion-float')
  })

  it('honors placement', async () => {
    const { getByTestId, getByRole } = renderTooltip({ placement: 'bottom' })
    fireEvent.mouseEnter(getByTestId('trigger'))
    const tooltip = await waitFor(() => {
      const el = getByRole('tooltip')
      expect(el).toBeInTheDocument()
      return el as HTMLElement
    })

    expect(tooltip.style.transform).toMatch(/translate/)
    expect(tooltip.getAttribute('data-placement')).toBe('bottom')
  })

  it('preserves an existing trigger description while adding and removing the tooltip link', async () => {
    const { getByRole, findByRole } = renderTooltip({
      trigger: (
        <button type="button" aria-describedby="help">
          Info
        </button>
      ),
    })
    const trigger = getByRole('button')
    fireEvent.mouseEnter(trigger)
    const tooltip = await findByRole('tooltip')
    await act(async () => {})
    await waitFor(() => expect(trigger).toHaveAttribute('aria-describedby', `help ${tooltip.id}`))
    fireEvent.mouseLeave(trigger)
    await waitFor(() => expect(trigger).toHaveAttribute('aria-describedby', 'help'))
  })

  it('never acquires host Back while shown', async () => {
    const { counts, connect } = renderWithHostBack(
      <Tooltip trigger={<button type="button">Info</button>} content="Hint" />,
    )
    await connect()
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Info' }))
    await waitFor(() => expect(screen.getByRole('tooltip')).toHaveTextContent('Hint'))
    expect(counts.acquisitions).toBe(0)
    expect(screen.queryByTestId('host-back')).toBeNull()
  })
})
