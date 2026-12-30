import { Link } from '@macrox-pro/minis'
import { useCallback, useSyncExternalStore } from 'react'
import type { ComponentProps, MouseEvent } from 'react'

export const BASE_URL: string = import.meta.env.BASE_URL

export function normalizeBase(base: string): string {
  const trimmed = base.trim()
  if (!trimmed || trimmed === '/') return '/'
  return `/${trimmed.replace(/^\/+|\/+$/g, '')}/`
}

/** Remove the deployment base from a browser pathname and normalize trailing slashes. */
export function stripBase(pathname: string, base: string = BASE_URL): string {
  const normalizedBase = normalizeBase(base)
  const clean = pathname.split(/[?#]/)[0] ?? '/'
  if (normalizedBase === '/') return normalizeRoutePath(clean)
  const withoutSlash = normalizedBase.slice(0, -1)
  if (clean === withoutSlash || clean === normalizedBase) return '/'
  if (clean.startsWith(normalizedBase)) return normalizeRoutePath(clean.slice(normalizedBase.length))
  return normalizeRoutePath(clean)
}

export function normalizeRoutePath(path: string): string {
  const clean = (path.split(/[?#]/)[0] ?? '/').replace(/^\/+|\/+$/g, '')
  return clean ? `/${clean}/` : '/'
}

/** Build a browser href for an app-internal path under the deployment base. */
export function toHref(path: string, base: string = BASE_URL): string {
  if (path.startsWith('#')) return path
  const normalizedBase = normalizeBase(base)
  const [cleanPath, hash] = path.split('#')
  const trimmed = (cleanPath ?? '/').replace(/^\/+/, '')
  const href = trimmed ? `${normalizedBase}${trimmed}` : normalizedBase
  return hash ? `${href}#${hash}` : href
}

/**
 * GitHub Pages serves the root 404.html for unknown paths. When that happens for a
 * nested Playground or Storybook path, send the visitor to the deployed sub-app.
 */
export function resolveExternalRedirect(pathname: string, base: string = BASE_URL): string | null {
  const normalizedBase = normalizeBase(base)
  if (normalizedBase === '/') return null
  const route = stripBase(pathname, normalizedBase)
  if (route === '/playground/' || route.startsWith('/playground/')) return `${normalizedBase}playground/`
  if (route === '/storybook/' || route.startsWith('/storybook/')) return `${normalizedBase}storybook/`
  return null
}

const NAVIGATION_EVENT = 'minis-docs:navigate'

function subscribeNavigation(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange)
  window.addEventListener('hashchange', onChange)
  window.addEventListener(NAVIGATION_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener('hashchange', onChange)
    window.removeEventListener(NAVIGATION_EVENT, onChange)
  }
}

export function currentRoutePath(): string {
  if (typeof window === 'undefined') return '/'
  return stripBase(window.location.pathname)
}

/** Full browser location snapshot including search and hash for hash-aware scroll effects. */
export function currentLocationSnapshot(): string {
  if (typeof window === 'undefined') return '/'
  return `${window.location.pathname}${window.location.search}${window.location.hash}`
}

export function useLocationSnapshot(): string {
  const subscribe = useCallback((onChange: () => void) => subscribeNavigation(onChange), [])
  return useSyncExternalStore(subscribe, currentLocationSnapshot, () => '/')
}

/** Decodes the hash id from a location snapshot (`/path/#id` or `#id`). */
export function locationHashId(location: string): string | undefined {
  const index = location.indexOf('#')
  if (index === -1) return undefined
  const raw = location.slice(index + 1)
  if (!raw) return undefined
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

export function navigate(to: string): void {
  const href = toHref(to)
  window.history.pushState(null, '', href)
  window.dispatchEvent(new Event(NAVIGATION_EVENT))
  if (!to.includes('#') && typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0 })
  }
}

export function useRoutePath(): string {
  const subscribe = useCallback((onChange: () => void) => subscribeNavigation(onChange), [])
  return useSyncExternalStore(subscribe, currentRoutePath, () => '/')
}

type DocsLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & {
  to: string
  /** Skip the client-side navigation handler (for hash-only or custom anchors). */
  native?: boolean
}

export function handleDocsClick(
  event: MouseEvent<HTMLAnchorElement>,
  to: string,
  options: { native?: boolean; target?: string } = {},
) {
  if (event.defaultPrevented || options.native) return
  if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return
  if (options.target && options.target !== '_self') return
  event.preventDefault()
  navigate(to)
}

export function DocsLink({ to, native, onClick, children, ...props }: DocsLinkProps) {
  return (
    <Link
      href={toHref(to)}
      onClick={(event) => {
        onClick?.(event)
        handleDocsClick(event, to, { native, target: props.target })
      }}
      {...props}
    >
      {children}
    </Link>
  )
}
