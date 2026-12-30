import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type * as UnibridgeMock from '@unibridge/core/mock'
import type { MockBridgeOptions } from '@unibridge/core/mock'
import { afterEach, describe, expect, it, vi } from 'vitest'

const closing = vi.hoisted(() => ({ calls: [] as boolean[] }))

vi.mock('@unibridge/core/mock', async (importOriginal) => {
  const actual = await importOriginal<typeof UnibridgeMock>()
  return {
    ...actual,
    createMockBridge: (options: MockBridgeOptions) =>
      actual.createMockBridge({
        ...options,
        features: {
          ...options.features,
          closingConfirmation: {
            set: (value: boolean) => {
              closing.calls.push(value)
            },
          },
        },
      }),
  }
})

import { App } from './app'

afterEach(() => {
  cleanup()
  closing.calls = []
})

describe('closing confirmation cleanup', () => {
  it('resets closing confirmation when toggled off and when unmounted while active', async () => {
    const view = render(<App />)
    await waitFor(() => expect(screen.getByTestId('bridge-status')).toHaveTextContent('ready'))

    fireEvent.click(screen.getByLabelText('Host preview'))
    const listbox = await waitFor(() => {
      const node = document.querySelector<HTMLElement>('[data-slot="select-listbox"]')
      expect(node).not.toBeNull()
      return node as HTMLElement
    })
    fireEvent.click(listbox.querySelectorAll('[role="option"]')[1] as HTMLElement)
    await waitFor(() => expect(screen.getByTestId('bridge-status')).toHaveTextContent('ready'))

    const toggle = await screen.findByRole('switch', { name: 'Request closing confirmation' })
    await waitFor(() => expect(toggle).toBeEnabled())
    expect(screen.getByTestId('closing-status')).toHaveTextContent('closingConfirmation: available')

    fireEvent.click(toggle)
    await waitFor(() => expect(closing.calls).toEqual([true]))
    expect(screen.getByTestId('closing-status')).toHaveTextContent('closingConfirmation: active')

    fireEvent.click(toggle)
    await waitFor(() => expect(closing.calls).toEqual([true, false]))
    expect(screen.getByTestId('closing-status')).toHaveTextContent('closingConfirmation: available')

    fireEvent.click(toggle)
    await waitFor(() => expect(closing.calls).toEqual([true, false, true]))
    view.unmount()
    expect(closing.calls).toEqual([true, false, true, false])
  })
})
