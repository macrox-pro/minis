import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type StorageScope = 'storage' | 'cloudStorage' | 'secureStorage'

type StorageKeyRegistryValue = {
  keysByScope: Readonly<Record<StorageScope, readonly string[]>>
  recordKey: (scope: StorageScope, key: string) => void
}

const EMPTY_KEYS: Record<StorageScope, readonly string[]> = {
  storage: [],
  cloudStorage: [],
  secureStorage: [],
}

const StorageKeyRegistryContext = createContext<StorageKeyRegistryValue | null>(null)

export function StorageKeyRegistryProvider({ children }: { children: ReactNode }) {
  const [keysByScope, setKeysByScope] = useState<Record<StorageScope, readonly string[]>>(EMPTY_KEYS)

  const recordKey = useCallback((scope: StorageScope, key: string) => {
    if (key.length === 0) return
    setKeysByScope((current) => {
      const existing = current[scope]
      if (existing[0] === key) return current
      return { ...current, [scope]: [key, ...existing.filter((item) => item !== key)] }
    })
  }, [])

  const value = useMemo<StorageKeyRegistryValue>(() => ({ keysByScope, recordKey }), [keysByScope, recordKey])

  return <StorageKeyRegistryContext value={value}>{children}</StorageKeyRegistryContext>
}

export function useStorageKeyRegistry(): StorageKeyRegistryValue {
  const value = useContext(StorageKeyRegistryContext)
  if (!value) throw new Error('useStorageKeyRegistry must be used inside StorageKeyRegistryProvider')
  return value
}
