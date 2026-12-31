import { UnibridgeError, createStorage } from '@unibridge/core'
import type { BridgeState, FeatureMap, StorageFeature, StorageLimits } from '@unibridge/core'
import type * as UnibridgeMock from '@unibridge/core/mock'
import type { MockBridgeOptions } from '@unibridge/core/mock'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type StorageControl = {
  features?: Partial<FeatureMap>
  bridgeError?: { message: string }
}

const storageControl = vi.hoisted(() => ({ override: null as StorageControl | null }))

vi.mock('@unibridge/core/mock', async (importOriginal) => {
  const actual = await importOriginal<typeof UnibridgeMock>()
  const { UnibridgeError: CoreUnibridgeError } = await import('@unibridge/core')
  return {
    ...actual,
    createMockBridge: (options: MockBridgeOptions) => {
      const override = storageControl.override
      const bridge = actual.createMockBridge({
        ...options,
        ...(override?.features ? { features: { ...options.features, ...override.features } } : {}),
      })
      if (!override?.bridgeError) return bridge
      let state: BridgeState = {
        status: 'error',
        platform: options.platform,
        launch: undefined,
        error: new CoreUnibridgeError('platform_unavailable', override.bridgeError.message),
      }
      const listeners = new Set<() => void>()
      const notify = () => {
        for (const listener of listeners) listener()
      }
      return new Proxy(bridge, {
        get(target, property) {
          if (property === 'getState') return () => state
          if (property === 'subscribe') {
            return (listener: () => void) => {
              listeners.add(listener)
              return () => {
                listeners.delete(listener)
              }
            }
          }
          if (property === 'connect') {
            return () => {
              notify()
              return Promise.reject(state.error)
            }
          }
          if (property === 'dispose') {
            return () => {
              listeners.clear()
              state = { status: 'idle', platform: options.platform, launch: undefined, error: undefined }
              target.dispose()
            }
          }
          const value = Reflect.get(target, property, target)
          return typeof value === 'function' ? value.bind(target) : value
        },
      })
    },
  }
})

import { App } from './app'

function createTestStorage(limits: StorageLimits = {}): StorageFeature {
  const map = new Map<string, string>()
  return createStorage(limits, {
    get: async (key) => map.get(key) ?? null,
    set: async (key, value) => {
      map.set(key, value)
    },
    remove: async (key) => {
      map.delete(key)
    },
  })
}

async function chooseHost(name: RegExp) {
  fireEvent.click(screen.getByLabelText('Host preview'))
  const listbox = await waitFor(() => {
    const node = document.querySelector<HTMLElement>('[data-slot="select-listbox"]')
    expect(node).not.toBeNull()
    return node as HTMLElement
  })
  fireEvent.click(within(listbox).getByRole('option', { name }))
  await waitFor(() => expect(document.querySelector('[data-slot="select-listbox"]')).toBeNull())
}

async function chooseReadyHost(name: RegExp) {
  await waitFor(() => expect(screen.getByTestId('bridge-status')).toHaveTextContent('ready'))
  await chooseHost(name)
  await waitFor(() => expect(screen.getByTestId('bridge-status')).toHaveTextContent('ready'))
}

async function waitForStorageReady(scope: string, source: string, currentState = 'absent') {
  await waitFor(() => {
    expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-scope', scope)
    expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-source', source)
  })
  if (source !== 'unavailable') {
    await waitFor(() => expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', currentState))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled())
  }
}

function storageStatus() {
  return screen.getByTestId('storage-status')
}

async function editKey(key: string) {
  await waitFor(() => expect(screen.getByLabelText('Storage key')).toBeEnabled())
  fireEvent.change(screen.getByLabelText('Storage key'), { target: { value: key } })
}

async function editValue(value: string) {
  await waitFor(() => expect(screen.getByLabelText('Storage value')).toBeEnabled())
  fireEvent.change(screen.getByLabelText('Storage value'), { target: { value } })
}

async function waitForActionsEnabled() {
  await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled())
}

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {}
  window.history.replaceState(null, '', '/')
  storageControl.override = null
  window.localStorage.clear()
})

afterEach(() => {
  cleanup()
  storageControl.override = null
  window.localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('playground storage harness', () => {
  it.each([
    [
      'Mock browser PWA',
      /Mock browser PWA/,
      { storage: 'browser-fallback', cloudStorage: 'unavailable', secureStorage: 'unavailable' },
    ],
    ['Mock Telegram', /Mock Telegram/, { storage: 'mock', cloudStorage: 'mock', secureStorage: 'mock' }],
    ['Mock VK', /Mock VK/, { storage: 'unavailable', cloudStorage: 'mock', secureStorage: 'unavailable' }],
    [
      'Mock OK (VK)',
      /Mock OK \(VK\)/,
      { storage: 'unavailable', cloudStorage: 'unavailable', secureStorage: 'unavailable' },
    ],
    ['Mock MAX', /Mock MAX/, { storage: 'mock', cloudStorage: 'unavailable', secureStorage: 'mock' }],
  ] as const)('reports truthful storage scope states for %s', async (_label, host, expected) => {
    render(<App />)
    expect(await screen.findAllByLabelText('Storage scope')).toHaveLength(1)
    expect(document.querySelectorAll('[data-testid^="storage-scope-"]')).toHaveLength(0)
    await chooseReadyHost(host)
    await waitFor(() => expect(screen.getByLabelText('Storage scope')).toBeEnabled())

    for (const scope of ['storage', 'cloudStorage', 'secureStorage'] as const) {
      fireEvent.change(screen.getByLabelText('Storage scope'), { target: { value: scope } })
      const source = expected[scope]
      await waitFor(() => {
        expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-scope', scope)
        expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-source', source)
        expect(screen.getByTestId('storage-detail')).toHaveAttribute(
          'data-available',
          source === 'unavailable' ? 'false' : 'true',
        )
        expect(screen.getByTestId('storage-source')).toHaveTextContent(source)
      })
      if (source === 'unavailable') {
        expect(screen.getByTestId('storage-limits')).toHaveTextContent('Limits: not exposed while unavailable')
        expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'unavailable')
        for (const name of ['Save', 'Read', 'Remove']) {
          expect(screen.getByRole('button', { name })).toBeDisabled()
        }
      } else {
        expect(screen.getByTestId('storage-limits')).toHaveTextContent('Limits: No documented limits (host-enforced)')
        await waitFor(() => expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'absent'))
        await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled())
      }
    }
  })

  it('keeps per-scope known keys and live values across scopes and routes, then resets on host switch', async () => {
    render(<App />)
    await chooseReadyHost(/Mock Telegram/)
    await waitForStorageReady('storage', 'mock')

    await editValue('first value')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'success'))
    expect(screen.getByTestId('storage-current')).toHaveTextContent('"first value"')
    await editKey('alpha')
    await waitForActionsEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent('Saved "alpha" in Device storage; read-after-write matched.'),
    )
    expect(screen.getByTestId('storage-current')).toHaveTextContent('"first value"')
    expect(screen.getByRole('button', { name: 'alpha' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'minis-playground-note' })).toBeInTheDocument()

    const scopeSelect = screen.getByLabelText('Storage scope')
    await waitFor(() => expect(scopeSelect).toBeEnabled())
    scopeSelect.focus()
    fireEvent.change(scopeSelect, { target: { value: 'cloudStorage' } })
    await waitForStorageReady('cloudStorage', 'mock')
    await waitFor(() => expect(scopeSelect).toHaveFocus())
    expect(screen.getByTestId('storage-known-keys-empty')).toBeInTheDocument()
    await editKey('alpha')
    await editValue('cloud value')
    await waitForActionsEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent('Saved "alpha" in Cloud storage; read-after-write matched.'),
    )
    expect(screen.getByTestId('storage-current')).toHaveTextContent('"cloud value"')

    await waitFor(() => expect(screen.getByLabelText('Storage scope')).toBeEnabled())
    fireEvent.change(screen.getByLabelText('Storage scope'), { target: { value: 'storage' } })
    await waitForStorageReady('storage', 'mock', 'present')
    expect(screen.getByTestId('storage-current')).toHaveTextContent('"first value"')
    expect(screen.getByRole('button', { name: 'alpha' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'minis-playground-note' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Showcase' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Component showcase' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Open the overlay and host-Back lab on Home' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'MINIS PLAYGROUND' })).toBeInTheDocument()
    await waitForStorageReady('storage', 'mock', 'present')
    expect(screen.getByRole('button', { name: 'alpha' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'alpha' }))
    await waitFor(() => expect(screen.getByTestId('storage-current')).toHaveTextContent('"first value"'))
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'present')
    expect(storageStatus()).toHaveTextContent('Selected key "alpha" in Device storage.')

    await chooseReadyHost(/Mock MAX/)
    await waitForStorageReady('storage', 'mock')
    expect(screen.getByTestId('storage-known-keys-empty')).toBeInTheDocument()
    expect(screen.getByTestId('storage-current')).toHaveTextContent('Not set in Device storage.')
  })

  it('normalizes empty values to absent only when the host reports emptyValueIsAbsent', async () => {
    storageControl.override = {
      features: { storage: createTestStorage({ emptyValueIsAbsent: true }) },
    }
    render(<App />)
    await chooseReadyHost(/Mock MAX/)
    await waitForStorageReady('storage', 'mock')
    expect(screen.getByTestId('storage-limits')).toHaveTextContent('empty value reads as absent')

    await editValue('')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'success'))
    expect(storageStatus()).toHaveTextContent(
      'Saved "minis-playground-note" in Device storage; the host stores empty values as absent.',
    )
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'absent')
    expect(screen.getByTestId('storage-current')).toHaveTextContent('Not set in Device storage.')
    expect(screen.getByRole('button', { name: 'minis-playground-note' })).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus())
    await waitForActionsEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Read' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent('"minis-playground-note" is not set in Device storage.'),
    )
  })

  it('shows an empty stored string as a present value when the host keeps empty values', async () => {
    render(<App />)
    await chooseReadyHost(/Mock MAX/)
    await waitForStorageReady('storage', 'mock')
    await editValue('')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent(
        'Saved "minis-playground-note" in Device storage; read-after-write matched.',
      ),
    )
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'present')
    expect(screen.getByTestId('storage-current')).toHaveTextContent('""')
  })

  it('marks read-after-write mismatches as failed, shows the actual value and does not record the key', async () => {
    const values = new Map<string, string>()
    const storage: StorageFeature = {
      limits: {},
      get: async (key) => values.get(key) ?? null,
      set: async (key, value) => {
        values.set(key, value.slice(0, 7))
      },
      remove: async (key) => {
        values.delete(key)
      },
    }
    storageControl.override = { features: { storage } }
    render(<App />)
    await chooseReadyHost(/Mock MAX/)
    await waitForStorageReady('storage', 'mock')
    await editKey('mismatch-key')
    await editValue('longer value')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'failed'))
    expect(storageStatus()).toHaveTextContent(
      'Saved "mismatch-key" in Device storage, but read-after-write returned "longer ".',
    )
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'present')
    expect(screen.getByTestId('storage-current')).toHaveTextContent('"longer "')
    expect(screen.getByTestId('storage-known-keys-empty')).toBeInTheDocument()
    await waitForActionsEnabled()
  })

  it('classifies declined, unsupported and failed host errors and recovers after errors', async () => {
    const values = new Map<string, string>()
    const storage: StorageFeature = {
      limits: {},
      get: async (key) => {
        if (key === 'fail-key') throw new UnibridgeError('request_failed', 'Host read failed')
        return values.get(key) ?? null
      },
      set: async (key, value) => {
        if (key === 'declined-key') throw new UnibridgeError('user_declined', 'User denied the write')
        if (key === 'unsupported-key') throw new UnibridgeError('unsupported_feature', 'Feature not supported')
        if (key === 'failed-key') throw new UnibridgeError('request_failed', 'Host write failed')
        values.set(key, value)
      },
      remove: async (key) => {
        if (key === 'remove-key') throw new UnibridgeError('request_failed', 'Host remove failed')
        values.delete(key)
      },
    }
    storageControl.override = { features: { storage } }
    render(<App />)
    await chooseReadyHost(/Mock MAX/)
    await waitForStorageReady('storage', 'mock')

    for (const [key, action, outcome, message] of [
      ['declined-key', 'Save', 'declined', 'User denied the write'],
      ['unsupported-key', 'Save', 'unsupported', 'Feature not supported'],
      ['failed-key', 'Save', 'failed', 'Host write failed'],
      ['fail-key', 'Read', 'failed', 'Host read failed'],
      ['remove-key', 'Remove', 'failed', 'Host remove failed'],
    ] as const) {
      await editKey(key)
      await editValue('attempt')
      await waitForActionsEnabled()
      fireEvent.click(screen.getByRole('button', { name: action }))
      await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', outcome))
      expect(storageStatus()).toHaveTextContent(message)
      await waitForActionsEnabled()
    }
    expect(screen.getByTestId('storage-known-keys-empty')).toBeInTheDocument()
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'unknown')
    expect(screen.getByTestId('storage-current')).toHaveTextContent(
      'Remove failed; the stored value may be unchanged or removed.',
    )

    await editKey('recovered-key')
    await editValue('recovered value')
    await waitForActionsEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'success'))
    expect(screen.getByTestId('storage-current')).toHaveTextContent('"recovered value"')
    expect(screen.getByRole('button', { name: 'recovered-key' })).toBeInTheDocument()
  })

  it('keeps verification unknown after write confirmation failures and reports that the write may have succeeded', async () => {
    const values = new Map<string, string>()
    let failVerification = false
    const storage: StorageFeature = {
      limits: {},
      get: async (key) => {
        if (failVerification) {
          failVerification = false
          throw new UnibridgeError('request_failed', 'Verification unavailable')
        }
        return values.get(key) ?? null
      },
      set: async (key, value) => {
        values.set(key, value)
        failVerification = true
      },
      remove: async (key) => {
        values.delete(key)
        failVerification = true
      },
    }
    storageControl.override = { features: { storage } }
    render(<App />)
    await chooseReadyHost(/Mock MAX/)
    await waitForStorageReady('storage', 'mock')
    await editValue('verified later')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'failed'))
    expect(storageStatus()).toHaveTextContent(
      'Saved "minis-playground-note" in Device storage, but verification failed: Verification unavailable. The write may have succeeded.',
    )
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'unknown')
    expect(screen.getByTestId('storage-current')).toHaveTextContent(
      'Saved "minis-playground-note", but verification failed; the stored value is unknown.',
    )
    expect(screen.getByTestId('storage-known-keys-empty')).toBeInTheDocument()

    await waitForActionsEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Read' }))
    await waitFor(() => expect(screen.getByTestId('storage-current')).toHaveTextContent('"verified later"'))
    expect(screen.getByRole('button', { name: 'minis-playground-note' })).toBeInTheDocument()
    await waitForActionsEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await waitFor(() => expect(storageStatus()).toHaveAttribute('data-outcome', 'failed'))
    expect(storageStatus()).toHaveTextContent(
      'Removed "minis-playground-note" from Device storage, but verification failed: Verification unavailable. The removal may have succeeded.',
    )
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'unknown')
    expect(screen.getByTestId('storage-current')).toHaveTextContent(
      'Removed "minis-playground-note", but verification failed; the stored value is unknown.',
    )
    await waitForActionsEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Read' }))
    await waitFor(() =>
      expect(storageStatus()).toHaveTextContent('"minis-playground-note" is not set in Device storage.'),
    )
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'absent')
  })

  it('locks storage controls while an action is pending and ignores a stale result after host switch', async () => {
    let resolveSet: (() => void) | undefined
    let setCalls = 0
    const values = new Map<string, string>()
    const storage: StorageFeature = {
      limits: {},
      get: async (key) => values.get(key) ?? null,
      set: (key, value) => {
        setCalls += 1
        return new Promise<void>((resolve) => {
          resolveSet = () => {
            values.set(key, value)
            resolve()
          }
        })
      },
      remove: async (key) => {
        values.delete(key)
      },
    }
    storageControl.override = { features: { storage } }
    render(<App />)
    await chooseReadyHost(/Mock MAX/)
    await waitForStorageReady('storage', 'mock')
    await editValue('pending value')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-busy', 'true'))
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Read' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Remove' })).toBeDisabled()
    expect(screen.getByLabelText('Storage scope')).toBeDisabled()
    expect(screen.getByLabelText('Storage key')).toBeDisabled()
    expect(screen.getByLabelText('Storage value')).toBeDisabled()
    expect(storageStatus()).toHaveAttribute('data-outcome', 'pending')
    expect(storageStatus()).toHaveTextContent('Saving "minis-playground-note" in Device storage…')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(setCalls).toBe(1)

    await chooseHost(/Mock browser PWA/)
    await waitFor(() => expect(screen.getByTestId('bridge-status')).toHaveTextContent('ready'))
    await waitFor(() => expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-source', 'browser-fallback'))
    await waitFor(() => expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'absent'))
    expect(storageStatus()).toHaveAttribute('data-outcome', 'idle')
    const staleResolve = resolveSet
    expect(staleResolve).toBeTypeOf('function')
    await act(async () => {
      staleResolve?.()
      await Promise.resolve()
    })
    expect(storageStatus()).toHaveAttribute('data-outcome', 'idle')
    expect(screen.getByTestId('storage-current')).toHaveTextContent('Not set in Device storage.')
  })

  it('reports bridge failure as failed rather than pending or unsupported', async () => {
    storageControl.override = { bridgeError: { message: 'Host bridge failed' } }
    render(<App />)
    await waitFor(() => expect(screen.getByTestId('bridge-status')).toHaveTextContent('ready'))
    await chooseHost(/Mock MAX/)
    await waitFor(() => expect(screen.getByTestId('bridge-status')).toHaveTextContent('error'))
    expect(screen.getByTestId('adapter-source')).toHaveTextContent('Runtime adapter source: failed')
    expect(screen.getByTestId('fullscreen')).toHaveAttribute('data-state', 'unavailable')
    expect(screen.getByTestId('fullscreen')).toHaveTextContent(/bridge connection failed/)
    expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-source', 'unavailable')
    expect(screen.getByTestId('storage-detail')).toHaveAttribute('data-available', 'false')
    expect(screen.getByTestId('storage-source')).toHaveTextContent('unavailable')
    expect(screen.getByTestId('storage-limits')).toHaveTextContent('Limits: Bridge connection failed')
    expect(screen.getByTestId('storage-current')).toHaveAttribute('data-state', 'error')
    expect(screen.getByTestId('storage-current')).toHaveTextContent('Bridge connection failed: Host bridge failed')
    expect(storageStatus()).toHaveAttribute('data-outcome', 'failed')
    expect(storageStatus()).toHaveTextContent('Bridge connection failed: Host bridge failed')
    for (const name of ['Save', 'Read', 'Remove']) expect(screen.getByRole('button', { name })).toBeDisabled()
  })
})
