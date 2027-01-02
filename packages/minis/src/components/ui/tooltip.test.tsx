import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { renderWithHostBack } from '../../testing/host-back'
import { Tooltip } from './tooltip'

type Deferred<T> = {
  promise: Promise<T>
  resolve: (value: T) => void
  reject: (reason?: unknown) => void
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

function floatExitAnimation(node: HTMLElement, finished: Promise<unknown>) {
  return {
    effect: {
      target: node,
      pseudoElement: null,
      getComputedTiming: () => ({ duration: 120, iterations: 1, endTime: 120 }),
    },
    animationName: 'minis-float-out',
    playState: 'running',
    finished,
    cancel: vi.fn(),
  } as unknown as Animation
}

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

  it('renders the decorative arrow inside the animated content surface', async () => {
    const { getByTestId } = renderTooltip({ placement: 'bottom' })
    const tooltip = await openTooltip(getByTestId('trigger'))
    const arrow = tooltip.querySelector('[data-slot="tooltip-arrow"]')
    const content = tooltip.querySelector('[data-slot="tooltip-content"]')

    expect(arrow).toBeInTheDocument()
    expect(arrow).toHaveAttribute('aria-hidden', 'true')
    expect(arrow).toHaveAttribute('data-slot', 'tooltip-arrow')
    expect(arrow).toHaveAttribute('fill', 'currentColor')
    expect(arrow).toHaveClass('text-foreground')
    expect(arrow?.parentElement).toBe(content)
    expect(arrow?.parentElement).not.toBe(tooltip)
    expect(content).toHaveClass('minis-motion-float', 'relative', 'overflow-visible')
    expect(content).toHaveClass('rounded-control')
    expect(content).not.toHaveClass('rounded-surface')
    expect(content).not.toBe(tooltip)
    expect(tooltip).toHaveAttribute('data-placement', 'bottom')
    expect(tooltip.style.transform).toMatch(/translate/)
  })

  it('keeps the arrow and bubble mounted together until the float-out animation settles', async () => {
    const { getByTestId, queryByRole } = renderTooltip()
    const trigger = getByTestId('trigger')
    const tooltip = await openTooltip(trigger)
    const content = tooltip.querySelector('[data-slot="tooltip-content"]') as HTMLElement
    const exit = deferred<Animation>()
    const animation = floatExitAnimation(content, exit.promise)
    Object.defineProperty(content, 'getAnimations', { configurable: true, value: () => [animation] })

    fireEvent.mouseLeave(trigger)
    expect(screen.getByRole('tooltip')).toBe(tooltip)
    expect(tooltip).toHaveAttribute('data-state', 'closed')
    expect(content).toHaveAttribute('data-state', 'closed')
    expect(tooltip.querySelector('[data-slot="tooltip-arrow"]')?.parentElement).toBe(content)

    await act(async () => {
      exit.resolve(animation)
      await Promise.resolve()
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(queryByRole('tooltip')).toBeNull()
  })

  it('invalidates a pending exit when reopened before the float-out animation settles', async () => {
    const { getByTestId } = renderTooltip()
    const trigger = getByTestId('trigger')
    const tooltip = await openTooltip(trigger)
    const content = tooltip.querySelector('[data-slot="tooltip-content"]') as HTMLElement
    const exit = deferred<Animation>()
    const animation = floatExitAnimation(content, exit.promise)
    Object.defineProperty(content, 'getAnimations', { configurable: true, value: () => [animation] })

    fireEvent.mouseLeave(trigger)
    expect(tooltip).toHaveAttribute('data-state', 'closed')
    fireEvent.mouseEnter(trigger)
    expect(screen.getByRole('tooltip')).toBe(tooltip)
    expect(tooltip).toHaveAttribute('data-state', 'open')

    await act(async () => {
      exit.resolve(animation)
      await Promise.resolve()
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(screen.getByRole('tooltip')).toBe(tooltip)
    expect(tooltip).toHaveAttribute('data-state', 'open')
    expect(tooltip.querySelector('[data-slot="tooltip-arrow"]')?.parentElement).toBe(content)
  })

  it('applies valid float motion variables on the outer positioning node and ignores invalid values', async () => {
    const { getByTestId, rerender } = renderTooltip({ motion: { enter: 0, exit: 310 } })
    const trigger = getByTestId('trigger')
    const tooltip = await openTooltip(trigger)
    expect(tooltip.style.getPropertyValue('--minis-float-in-duration')).toBe('0ms')
    expect(tooltip.style.getPropertyValue('--minis-float-out-duration')).toBe('310ms')
    expect(tooltip.style.transform).toMatch(/translate/)
    fireEvent.mouseLeave(trigger)
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())

    rerender(
      <Tooltip
        trigger={
          <button type="button" data-testid="trigger">
            Info
          </button>
        }
        content="Hint"
        motion={{ enter: -1, exit: Number.POSITIVE_INFINITY }}
      />,
    )
    const reopened = await openTooltip(getByTestId('trigger'))
    expect(reopened.style.getPropertyValue('--minis-float-in-duration')).toBe('')
    expect(reopened.style.getPropertyValue('--minis-float-out-duration')).toBe('')
  })

  it('cancels a paused owned exit and settles when its finished promise rejects', async () => {
    const { getByTestId, queryByRole } = renderTooltip()
    const trigger = getByTestId('trigger')
    const tooltip = await openTooltip(trigger)
    const content = tooltip.querySelector('[data-slot="tooltip-content"]') as HTMLElement
    const exit = deferred<Animation>()
    const animation = floatExitAnimation(content, exit.promise)
    Object.defineProperty(animation, 'playState', { configurable: true, value: 'paused' })
    const cancel = vi.fn(() => {
      exit.reject(new Error('cancelled'))
    })
    Object.assign(animation, { cancel })
    Object.defineProperty(content, 'getAnimations', { configurable: true, value: () => [animation] })

    fireEvent.mouseLeave(trigger)
    expect(cancel).toHaveBeenCalledTimes(1)
    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(queryByRole('tooltip')).toBeNull()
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
