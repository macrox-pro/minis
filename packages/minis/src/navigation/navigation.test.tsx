import { Outlet, RouterProvider, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import type { ParsedLocation } from '@tanstack/react-router'
import { createMockBridge } from '@unibridge/core/mock'
import { ControlSlot } from '@unibridge/react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { MinisProvider } from '../unibridge'
import { MINIS_VIEW_TRANSITIONS, MinisBackButtonBridge, resolveViewTransitionTypes } from './index'
import { TanStackBackButtonBridge, createMinisHistory, createMinisViewTransition } from './tanstack'

type MediaState = { md: boolean; reduced: boolean }

function installMatchMedia(initial: Partial<MediaState> = {}) {
  const state: MediaState = { md: false, reduced: false, ...initial }
  vi.stubGlobal('matchMedia', (query: string) => {
    const matches = query.includes('48rem')
      ? state.md
      : query.includes('prefers-reduced-motion')
        ? state.reduced
        : false
    return {
      matches,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
      onchange: null,
    } as MediaQueryList
  })
  return {
    set(next: Partial<MediaState>) {
      Object.assign(state, next)
    },
  }
}

function location(index: number, pathname = `/page-${index}`): ParsedLocation {
  return { pathname, state: { __TSR_index: index } } as unknown as ParsedLocation
}

function changeInfo(fromLocation: ParsedLocation, toLocation: ParsedLocation, overrides: Record<string, unknown> = {}) {
  return {
    fromLocation,
    toLocation,
    pathChanged: fromLocation.pathname !== toLocation.pathname,
    hrefChanged: fromLocation.pathname !== toLocation.pathname,
    hashChanged: false,
    ...overrides,
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('navigation core and TanStack Router adapter', () => {
  it('resolves push, opt-in back pop and tab types with invalid, equal and backward defaults', () => {
    expect(resolveViewTransitionTypes(0, 1)).toEqual([MINIS_VIEW_TRANSITIONS.push])
    expect(resolveViewTransitionTypes(0, 2)).toEqual([MINIS_VIEW_TRANSITIONS.push])
    expect(resolveViewTransitionTypes(2, 1)).toBe(false)
    expect(resolveViewTransitionTypes(2, 0)).toBe(false)
    expect(resolveViewTransitionTypes(2, 1, { backTransition: true })).toEqual([MINIS_VIEW_TRANSITIONS.pop])
    expect(resolveViewTransitionTypes(1, 1)).toBe(false)
    expect(resolveViewTransitionTypes(undefined, 1)).toBe(false)
    expect(resolveViewTransitionTypes(0, undefined)).toBe(false)
    for (const invalid of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -1]) {
      expect(resolveViewTransitionTypes(invalid, 1)).toBe(false)
      expect(resolveViewTransitionTypes(1, invalid)).toBe(false)
    }
    expect(resolveViewTransitionTypes(0, 1, { isTab: true })).toEqual([MINIS_VIEW_TRANSITIONS.tab])
    expect(resolveViewTransitionTypes(1, 2, { isTab: true })).toEqual([MINIS_VIEW_TRANSITIONS.tab])
    // Backward traversal stays skipped before isTab unless explicitly opted in.
    expect(resolveViewTransitionTypes(2, 1, { isTab: true })).toBe(false)
    expect(resolveViewTransitionTypes(2, 1, { isTab: true, backTransition: true })).toEqual([
      MINIS_VIEW_TRANSITIONS.pop,
    ])
    expect(
      resolveViewTransitionTypes(0, 1, { pushType: 'custom-push', popType: 'custom-pop', tabType: 'custom-tab' }),
    ).toEqual(['custom-push'])
    expect(resolveViewTransitionTypes(2, 1, { backTransition: true, popType: 'custom-pop' })).toEqual(['custom-pop'])
    expect(resolveViewTransitionTypes(0, 1, { isTab: true, tabType: 'custom-tab' })).toEqual(['custom-tab'])
  })

  it('is a safe no-op when no host back integration is mounted', () => {
    const back = vi.fn()
    expect(() =>
      render(<MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back }} />),
    ).not.toThrow()
    expect(back).not.toHaveBeenCalled()
  })

  it('wires router-agnostic NavigationAdapter to the /unibridge host back binder', async () => {
    const bridge = createMockBridge({ platform: 'browser', colorScheme: 'light' })
    const back = vi.fn()

    render(
      <MinisProvider unibridge={{ bridge, controls: { eagerFallback: true } }}>
        <MinisBackButtonBridge adapter={{ canGoBack: true, pathname: '/details', back }} />
        <ControlSlot
          name="backButton"
          render={(state) => (
            <button type="button" data-testid="fallback-back" onClick={state.press}>
              Back
            </button>
          )}
        />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
    })

    fireEvent.click(screen.getByTestId('fallback-back'))
    expect(back).toHaveBeenCalledTimes(1)
  })

  it('bootstraps memory history from startParam and resolves mobile TanStack ViewTransition types', () => {
    installMatchMedia()
    const history = createMinisHistory({
      mode: 'memory',
      startParam: 'item_42',
      resolveStartParam: (param) => (param.startsWith('item_') ? `/items/${param.slice(5)}` : undefined),
    })

    expect(history.location.pathname).toBe('/items/42')
    expect(history.canGoBack()).toBe(true)

    const vt = createMinisViewTransition()
    expect(typeof vt.types).toBe('function')
    if (typeof vt.types === 'function') {
      const fromLocation = location(0, '/')
      const toLocation = location(1, '/details')
      expect(vt.types(changeInfo(fromLocation, toLocation))).toEqual(['minis-push'])
      const backward = vt.types(changeInfo(toLocation, fromLocation))
      expect(backward).toBe(false)
      expect(vt.types(changeInfo(toLocation, fromLocation, { hashChanged: true }))).toBe(false)
      expect(vt.types(changeInfo(fromLocation, toLocation, { pathChanged: false, hashChanged: true }))).toBe(false)
      expect(vt.types(changeInfo(fromLocation, fromLocation, { pathChanged: false }))).toBe(false)
    }
  })

  it('gates transitions off on desktop, reduced motion and missing matchMedia/window', () => {
    const media = installMatchMedia()
    const tabClassifier = vi.fn(() => false)
    const vt = createMinisViewTransition({ isTabNavigation: tabClassifier, backTransition: true })
    if (typeof vt.types !== 'function') throw new Error('expected types callback')
    const from = location(0, '/')
    const to = location(1, '/details')

    expect(vt.types(changeInfo(from, to))).toEqual(['minis-push'])
    expect(tabClassifier).toHaveBeenCalledTimes(1)
    expect(vt.types(changeInfo(to, from))).toEqual(['minis-pop'])
    expect(tabClassifier).toHaveBeenCalledTimes(1)

    media.set({ md: true })
    expect(vt.types(changeInfo(from, to))).toBe(false)
    expect(vt.types(changeInfo(to, from))).toBe(false)
    expect(tabClassifier).toHaveBeenCalledTimes(1)

    media.set({ md: false, reduced: true })
    expect(vt.types(changeInfo(from, to))).toBe(false)
    expect(tabClassifier).toHaveBeenCalledTimes(1)

    // Breakpoint crossing between navigations uses the live media query each time.
    media.set({ md: false, reduced: false })
    expect(vt.types(changeInfo(from, to))).toEqual(['minis-push'])
    media.set({ md: true })
    expect(vt.types(changeInfo(from, to))).toBe(false)
    media.set({ md: false })
    expect(vt.types(changeInfo(from, to))).toEqual(['minis-push'])

    // Rapid navigation stays stateless and repeats the same decisions.
    const rapidVt = createMinisViewTransition()
    if (typeof rapidVt.types !== 'function') throw new Error('expected types callback')
    const rapid = []
    for (let index = 0; index < 20; index += 1) {
      rapid.push(rapidVt.types(changeInfo(location(index, `/p${index}`), location(index + 1, `/p${index + 1}`))))
      rapid.push(rapidVt.types(changeInfo(location(index + 1, `/p${index + 1}`), location(index, `/p${index}`))))
    }
    expect(rapid.filter((value) => value === false)).toHaveLength(20)
    expect(rapid.filter((value) => Array.isArray(value))).toHaveLength(20)

    vi.stubGlobal('matchMedia', undefined)
    expect(vt.types(changeInfo(from, to))).toBe(false)

    const savedWindow = globalThis.window
    vi.stubGlobal('window', undefined)
    expect(vt.types(changeInfo(from, to))).toBe(false)
    vi.stubGlobal('window', savedWindow)
  })

  it('never calls the tab classifier for backward traversal, desktop or reduced motion', () => {
    const media = installMatchMedia()
    const tabClassifier = vi.fn(() => true)
    const vt = createMinisViewTransition({ isTabNavigation: tabClassifier })
    if (typeof vt.types !== 'function') throw new Error('expected types callback')
    expect(vt.types(changeInfo(location(2, '/b'), location(1, '/a')))).toBe(false)
    expect(tabClassifier).not.toHaveBeenCalled()
    expect(vt.types(changeInfo(location(1, '/a'), location(2, '/b')))).toEqual(['minis-tab'])
    expect(tabClassifier).toHaveBeenCalledTimes(1)
    media.set({ md: true })
    expect(vt.types(changeInfo(location(1, '/a'), location(2, '/b')))).toBe(false)
    expect(tabClassifier).toHaveBeenCalledTimes(1)
    media.set({ md: false, reduced: true })
    expect(vt.types(changeInfo(location(1, '/a'), location(2, '/b')))).toBe(false)
    expect(tabClassifier).toHaveBeenCalledTimes(1)
  })

  it('handles history.go(-n), forward and replace traversals through the resolver', () => {
    installMatchMedia()
    const history = createMinisHistory({ mode: 'memory', initialEntries: ['/', '/a', '/b'] })
    const vt = createMinisViewTransition()
    const backOptIn = createMinisViewTransition({ backTransition: true })
    if (typeof vt.types !== 'function' || typeof backOptIn.types !== 'function') {
      throw new Error('expected types callbacks')
    }
    const typeOf = (callback: typeof vt.types, from: ParsedLocation, to: ParsedLocation) => {
      if (typeof callback !== 'function') return false
      return callback(changeInfo(from, to))
    }

    const top = history.location as unknown as ParsedLocation
    expect(top.pathname).toBe('/b')
    history.go(-2)
    const first = history.location as unknown as ParsedLocation
    expect(first.pathname).toBe('/')
    expect(typeOf(vt.types, top, first)).toBe(false)
    expect(typeOf(backOptIn.types, top, first)).toEqual(['minis-pop'])

    history.forward()
    const second = history.location as unknown as ParsedLocation
    expect(second.pathname).toBe('/a')
    expect(typeOf(vt.types, first, second)).toEqual(['minis-push'])

    history.replace('/replaced')
    const replaced = history.location as unknown as ParsedLocation
    expect(replaced.pathname).toBe('/replaced')
    // Same history index (replace) never animates even though the path changed.
    expect(typeOf(vt.types, second, replaced)).toBe(false)
  })

  it('connects TanStackBackButtonBridge to live TanStack Router stack', async () => {
    const bridge = createMockBridge({ platform: 'browser', colorScheme: 'light' })
    const history = createMinisHistory({ mode: 'memory', initialEntries: ['/', '/details'] })

    const rootRoute = createRootRoute({
      component: () => (
        <>
          <TanStackBackButtonBridge />
          <ControlSlot
            name="backButton"
            render={(state) => (
              <button type="button" data-testid="host-back" onClick={state.press}>
                Back
              </button>
            )}
          />
          <Outlet />
        </>
      ),
    })

    const homeRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/',
      component: () => <div data-testid="route-home">Home</div>,
    })

    const detailsRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/details',
      component: () => <div data-testid="route-details">Details</div>,
    })

    const router = createRouter({
      routeTree: rootRoute.addChildren([homeRoute, detailsRoute]),
      history,
    })

    render(
      <MinisProvider unibridge={{ bridge, controls: { eagerFallback: true } }}>
        <RouterProvider router={router} />
      </MinisProvider>,
    )

    await act(async () => {
      await bridge.connect()
      await router.load()
    })

    expect(screen.getByTestId('route-details')).toBeInTheDocument()

    await act(async () => {
      fireEvent.click(screen.getByTestId('host-back'))
      await router.load()
    })

    expect(screen.getByTestId('route-home')).toBeInTheDocument()
  })
})
