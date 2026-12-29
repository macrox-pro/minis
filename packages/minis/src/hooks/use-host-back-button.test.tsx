import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { HostBackButtonContext } from '../primitives/host-bridge'
import type { HostBackButtonBindingProps } from '../primitives/host-bridge'
import { useHostBackButton } from './use-host-back-button'

function FakeBinder({ handler, enabled }: HostBackButtonBindingProps) {
  return <button type="button" data-testid="binder" data-enabled={String(enabled)} onClick={handler} />
}

function Probe({ handler, enabled }: { handler: () => void; enabled: boolean }) {
  return <span data-slot="probe">{useHostBackButton(handler, enabled)}</span>
}

describe('useHostBackButton', () => {
  it('is a no-op outside a host back binder', () => {
    const view = render(<Probe handler={() => undefined} enabled />)
    expect(view.container.querySelector('[data-slot="probe"]')).toBeEmptyDOMElement()
  })

  it('renders the binder with the latest handler and enabled state', () => {
    const first = vi.fn()
    const second = vi.fn()
    const view = render(
      <HostBackButtonContext value={FakeBinder}>
        <Probe handler={first} enabled={false} />
      </HostBackButtonContext>,
    )
    expect(screen.getByTestId('binder')).toHaveAttribute('data-enabled', 'false')

    view.rerender(
      <HostBackButtonContext value={FakeBinder}>
        <Probe handler={first} enabled />
      </HostBackButtonContext>,
    )
    expect(screen.getByTestId('binder')).toHaveAttribute('data-enabled', 'true')
    fireEvent.click(screen.getByTestId('binder'))
    expect(first).toHaveBeenCalledTimes(1)

    view.rerender(
      <HostBackButtonContext value={FakeBinder}>
        <Probe handler={second} enabled />
      </HostBackButtonContext>,
    )
    fireEvent.click(screen.getByTestId('binder'))
    expect(second).toHaveBeenCalledTimes(1)
  })
})
