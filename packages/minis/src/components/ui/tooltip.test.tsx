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

async function openTooltip(trigger: HTMLElement, event: 'hover' | 'focus' = 'hover') {
  if (event === 'hover') fireEvent.mouseEnter(trigger)
  else fireEvent.focus(trigger)
  const tooltip = await screen.findByRole('tooltip')
  await act(async () => {})
  return tooltip
}

describe('Tooltip', () => {
  it('opens on mouse hover and focus', async () => {
    const onOpenChange = vi.fn()
    const { getByTestId, queryByRole } = renderTooltip({ onOpenChange })
    const trigger = getByTestId('trigger')

    expect(await openTooltip(trigger)).toHaveTextContent('Hint')
    expect(onOpenChange).toHaveBeenCalledWith(true)

    fireEvent.mouseLeave(trigger)
    await waitFor(() => expect(queryByRole('tooltip')).toBeNull())

    expect(await openTooltip(trigger, 'focus')).toHaveTextContent('Hint')
  })

  it('ignores a touch pointer', async () => {
    const { getByTestId, queryByRole } = renderTooltip()
    const trigger = getByTestId('trigger')

    fireEvent.pointerDown(trigger, { pointerType: 'touch' })
    fireEvent.pointerEnter(trigger, { pointerType: 'touch' })
    fireEvent.mouseEnter(trigger)

    expect(queryByRole('tooltip')).toBeNull()
  })

  it('closes on trigger click, Escape, and outside press', async () => {
    const { getByTestId, queryByRole } = renderTooltip()
    const trigger = getByTestId('trigger')

    await openTooltip(trigger)

    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(queryByRole('tooltip')).toBeNull())

    fireEvent.mouseLeave(trigger)
    await openTooltip(trigger, 'focus')

    fireEvent.click(trigger)
    await waitFor(() => expect(queryByRole('tooltip')).toBeNull())

    fireEvent.mouseLeave(trigger)
    await openTooltip(trigger, 'focus')

    fireEvent.pointerDown(document.body)
    await waitFor(() => expect(queryByRole('tooltip')).toBeNull())
  })

  it('calls onOpenChange once per change', async () => {
    const onOpenChange = vi.fn()
    const { getByTestId, queryByRole } = renderTooltip({ onOpenChange })
    const trigger = getByTestId('trigger')

    await openTooltip(trigger)
    fireEvent.mouseLeave(trigger)
    await waitFor(() => expect(queryByRole('tooltip')).toBeNull())

    expect(onOpenChange).toHaveBeenCalledTimes(2)
    expect(onOpenChange).toHaveBeenNthCalledWith(1, true)
    expect(onOpenChange).toHaveBeenNthCalledWith(2, false)
  })

  it('keeps the positioning transform on the outer element', async () => {
    const { getByTestId } = renderTooltip()
    const tooltip = await openTooltip(getByTestId('trigger'))

    expect(tooltip).toHaveAttribute('data-slot', 'tooltip')
    expect(tooltip.style.transform).toMatch(/translate/)
    const content = tooltip.querySelector('[data-slot="tooltip-content"]')
    expect(content).not.toBeNull()
    expect(content).toHaveClass('minis-motion-float')
    expect(tooltip).not.toHaveClass('minis-motion-float')
  })

  it('honors placement', async () => {
    const { getByTestId } = renderTooltip({ placement: 'bottom' })
    const tooltip = await openTooltip(getByTestId('trigger'))

    expect(tooltip.style.transform).toMatch(/translate/)
    expect(tooltip).toHaveAttribute('data-placement', 'bottom')
  })

  it('renders a decorative arrow hidden from assistive technology', async () => {
    const { getByTestId } = renderTooltip({ placement: 'bottom' })
    const tooltip = await openTooltip(getByTestId('trigger'))
    const arrow = tooltip.querySelector('[data-slot="tooltip-arrow"]')

    expect(arrow).toBeInTheDocument()
    expect(arrow).toHaveAttribute('aria-hidden', 'true')
    expect(arrow).toHaveAttribute('data-slot', 'tooltip-arrow')
    expect(tooltip).toHaveAttribute('data-placement', 'bottom')
  })

  it('links the tooltip with aria-describedby while preserving an existing description', async () => {
    const { getByRole } = renderTooltip({
      trigger: (
        <button type="button" aria-describedby="help">
          Info
        </button>
      ),
    })
    const trigger = getByRole('button')
    const tooltip = await openTooltip(trigger)
    expect(trigger).toHaveAttribute('aria-describedby', `help ${tooltip.id}`)
    fireEvent.mouseLeave(trigger)
    await waitFor(() => expect(trigger).toHaveAttribute('aria-describedby', 'help'))
  })

  it('never acquires host Back while shown', async () => {
    const { counts, connect } = renderWithHostBack(
      <Tooltip trigger={<button type="button">Info</button>} content="Hint" />,
    )
    await connect()
    expect(await openTooltip(screen.getByRole('button', { name: 'Info' }))).toHaveTextContent('Hint')
    expect(counts.acquisitions).toBe(0)
    expect(screen.queryByTestId('host-back')).toBeNull()
  })
})
