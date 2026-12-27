import { ControlsContext } from '@unibridge/react'
import type { Controls } from '@unibridge/core'
import { act, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { useHostBackButton } from './use-host-back-button'

function createControls() {
  const release = vi.fn()
  const acquire = vi.fn((_config: { onClick: () => void }) => ({ update: vi.fn(), release }))
  const controls = { backButton: { acquire } } as unknown as Controls
  return { controls, acquire, release }
}

function Probe({ handler, enabled }: { handler: () => void; enabled: boolean }) {
  return <span data-slot="probe">{useHostBackButton(handler, enabled)}</span>
}

describe('useHostBackButton', () => {
  it('is a no-op outside a controls provider', () => {
    expect(() => render(<Probe handler={() => undefined} enabled />)).not.toThrow()
  })

  it('acquires the LIFO back button while enabled and releases on disable and unmount', () => {
    const { controls, acquire, release } = createControls()
    const handler = vi.fn()
    const view = render(
      <ControlsContext value={controls}>
        <Probe handler={handler} enabled={false} />
      </ControlsContext>,
    )
    expect(acquire).not.toHaveBeenCalled()

    view.rerender(
      <ControlsContext value={controls}>
        <Probe handler={handler} enabled />
      </ControlsContext>,
    )
    expect(acquire).toHaveBeenCalledTimes(1)
    const config = acquire.mock.calls[0]![0]
    act(() => config.onClick())
    expect(handler).toHaveBeenCalledTimes(1)

    view.rerender(
      <ControlsContext value={controls}>
        <Probe handler={handler} enabled={false} />
      </ControlsContext>,
    )
    expect(release).toHaveBeenCalledTimes(1)

    view.rerender(
      <ControlsContext value={controls}>
        <Probe handler={handler} enabled />
      </ControlsContext>,
    )
    expect(acquire).toHaveBeenCalledTimes(2)
    view.unmount()
    expect(release).toHaveBeenCalledTimes(2)
  })

  it('runs the latest handler without re-acquiring', () => {
    const { controls, acquire } = createControls()
    const first = vi.fn()
    const second = vi.fn()
    const view = render(
      <ControlsContext value={controls}>
        <Probe handler={first} enabled />
      </ControlsContext>,
    )
    view.rerender(
      <ControlsContext value={controls}>
        <Probe handler={second} enabled />
      </ControlsContext>,
    )
    expect(acquire).toHaveBeenCalledTimes(1)
    const config = acquire.mock.calls[0]![0]
    act(() => config.onClick())
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })
})
