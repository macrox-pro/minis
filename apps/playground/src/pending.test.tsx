import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type * as UnibridgeMock from '@unibridge/core/mock'
import type { MockBridgeOptions } from '@unibridge/core/mock'
import { afterEach, describe, expect, it, vi } from 'vitest'

const bridgeControl = vi.hoisted(() => ({ release: null as (() => void) | null }))

vi.mock('@unibridge/core/mock', async (importOriginal) => {
  const actual = await importOriginal<typeof UnibridgeMock>()
  return {
    ...actual,
    createMockBridge: (options: MockBridgeOptions) => {
      const bridge = actual.createMockBridge(options)
      const originalConnect = bridge.connect.bind(bridge)
      return new Proxy(bridge, {
        get(target, property) {
          if (property === 'connect') {
            return () =>
              new Promise((resolve, reject) => {
                bridgeControl.release = () => {
                  originalConnect().then(resolve, reject)
                }
              })
          }
          const value = Reflect.get(target, property, target)
          return typeof value === 'function' ? value.bind(target) : value
        },
      })
    },
  }
})

import { App } from './app'

afterEach(() => {
  cleanup()
  bridgeControl.release = null
})

describe('delayed bridge readiness', () => {
  it('shows pending features, fullscreen state and disabled storage actions until the bridge resolves', async () => {
    render(<App />)
    await waitFor(() => expect(screen.getByTestId('bridge-status')).toHaveTextContent('ready'))

    fireEvent.click(screen.getByLabelText('Host preview'))
    const listbox = await waitFor(() => {
      const node = document.querySelector<HTMLElement>('[data-slot="select-listbox"]')
      expect(node).not.toBeNull()
      return node as HTMLElement
    })
    fireEvent.click(listbox.querySelectorAll('[role="option"]')[1] as HTMLElement)

    await waitFor(() =>
      expect(document.querySelector('[data-feature="storage"]')).toHaveAttribute('data-state', 'pending'),
    )
    expect(document.querySelector('[data-feature="lifecycle"]')).toHaveAttribute('data-state', 'pending')
    expect(screen.getByTestId('adapter-source')).toHaveTextContent('Runtime adapter source: pending')
    expect(screen.getByTestId('fullscreen')).toHaveAttribute('data-state', 'pending')
    expect(screen.getByTestId('fullscreen')).toHaveTextContent(/Fullscreen pending.*waiting for a host snapshot/)
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    expect(screen.getByTestId('storage-status')).toHaveAttribute('data-outcome', 'idle')

    act(() => bridgeControl.release?.())

    await waitFor(() => expect(screen.getByTestId('bridge-status')).toHaveTextContent('ready'))
    await waitFor(() =>
      expect(document.querySelector('[data-feature="storage"]')).toHaveAttribute('data-state', 'browser-fallback'),
    )
    expect(screen.getByTestId('adapter-source')).toHaveTextContent('Runtime adapter source: browser-fallback')
    expect(screen.getByTestId('fullscreen')).toHaveAttribute('data-state', 'unavailable')
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled()
  })
})
