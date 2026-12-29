import { Outlet, RouterProvider, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import type { ParsedLocation } from '@tanstack/react-router'
import { createMockBridge } from '@unibridge/core/mock'
import { ControlSlot } from '@unibridge/react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { MinisProvider } from '../unibridge'
import { MINIS_VIEW_TRANSITIONS, MinisBackButtonBridge, resolveViewTransitionTypes } from './index'
import { TanStackBackButtonBridge, createMinisHistory, createMinisViewTransition } from './tanstack'

describe('navigation core and TanStack Router adapter', () => {
  it('computes directional View Transition types from history indices', () => {
    expect(resolveViewTransitionTypes(0, 1)).toEqual([MINIS_VIEW_TRANSITIONS.push])
    expect(resolveViewTransitionTypes(2, 1)).toEqual([MINIS_VIEW_TRANSITIONS.pop])
    expect(resolveViewTransitionTypes(1, 1)).toBe(false)
    expect(resolveViewTransitionTypes(undefined, 1)).toBe(false)
    expect(resolveViewTransitionTypes(0, 1, { isTab: true })).toEqual([MINIS_VIEW_TRANSITIONS.tab])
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

  it('bootstraps memory history from startParam and resolves TanStack ViewTransition types', () => {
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
      const fromLocation = { pathname: '/', state: { __TSR_index: 0 } } as unknown as ParsedLocation
      const toLocation = { pathname: '/details', state: { __TSR_index: 1 } } as unknown as ParsedLocation
      expect(
        vt.types({
          fromLocation,
          toLocation,
          pathChanged: true,
          hrefChanged: true,
          hashChanged: false,
        }),
      ).toEqual(['minis-push'])
      expect(
        vt.types({
          fromLocation: toLocation,
          toLocation: fromLocation,
          pathChanged: true,
          hrefChanged: true,
          hashChanged: false,
        }),
      ).toEqual(['minis-pop'])
    }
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
