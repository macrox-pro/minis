import { act, fireEvent, render } from '@testing-library/react'
import { useEffect, useRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { SnackbarProvider } from '../components/ui/snackbar-provider'
import { useSnackbar } from './use-snackbar'

type SnackbarController = ReturnType<typeof useSnackbar>

describe('useSnackbar', () => {
  it('throws a clear error outside a SnackbarProvider', () => {
    function Probe() {
      useSnackbar()
      return null
    }
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    try {
      expect(() => render(<Probe />)).toThrow('useSnackbar must be used within a SnackbarProvider')
    } finally {
      consoleError.mockRestore()
    }
  })

  it('returns stable controls tied to the nearest provider and unique synchronous ids', () => {
    const seen: SnackbarController[] = []
    const ids: string[] = []

    function Child() {
      const controller = useSnackbar()
      const firstRender = useRef(true)
      if (firstRender.current) {
        seen.push(controller)
        firstRender.current = false
      } else {
        seen.push(controller)
      }
      return (
        <button
          type="button"
          onClick={() => {
            ids.push(controller.add({ content: 'One' }))
            const second = controller.add({ content: 'Two' })
            ids.push(second)
            controller.dismiss('unknown-id')
            controller.dismiss(second)
          }}
        >
          Add
        </button>
      )
    }

    const { getByRole, rerender } = render(
      <SnackbarProvider>
        <Child />
      </SnackbarProvider>,
    )
    rerender(
      <SnackbarProvider>
        <Child />
      </SnackbarProvider>,
    )
    expect(seen.length).toBeGreaterThanOrEqual(2)
    expect(seen[0]).toBe(seen[1])
    expect(Object.keys(seen[0]!).toSorted()).toEqual(['add', 'clear', 'dismiss'])

    fireEvent.click(getByRole('button', { name: 'Add' }))
    expect(ids).toHaveLength(2)
    expect(ids[0]).not.toBe(ids[1])
    expect(ids[0]).toEqual(expect.any(String))
    expect(ids[1]).toEqual(expect.any(String))
  })

  it('uses the nearest provider controller when providers are nested', () => {
    const outerCalls = vi.fn()
    const innerCalls = vi.fn()

    function Capture({ onReady }: { onReady: (controller: SnackbarController) => void }) {
      const controller = useSnackbar()
      useEffect(() => {
        onReady(controller)
      }, [controller, onReady])
      return null
    }

    function Inner() {
      const controller = useSnackbar()
      return (
        <button type="button" onClick={() => controller.add({ content: 'Inner toast' })}>
          Add inner
        </button>
      )
    }

    const { getByRole, getByText } = render(
      <SnackbarProvider>
        <Capture onReady={outerCalls} />
        <SnackbarProvider>
          <Capture onReady={innerCalls} />
          <Inner />
        </SnackbarProvider>
      </SnackbarProvider>,
    )
    expect(outerCalls).toHaveBeenCalledTimes(1)
    expect(innerCalls).toHaveBeenCalledTimes(1)

    act(() => {
      fireEvent.click(getByRole('button', { name: 'Add inner' }))
    })
    expect(getByText('Inner toast')).toBeInTheDocument()
  })
})
