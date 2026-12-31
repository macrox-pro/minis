import { act, fireEvent, render } from '@testing-library/react'
import { Profiler, createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Button } from './button'
import type { ButtonProps } from './button'

const VARIANTS = ['primary', 'secondary', 'outline', 'ghost', 'destructive', 'gradient'] as const

function cssVar(el: HTMLElement, name: string) {
  return el.style.getPropertyValue(`--minis-button-${name}`)
}

function renderButton(initial: ButtonProps = {}) {
  const ui = (props: ButtonProps) => <Button {...{ children: 'Hi', ...props }} />
  const result = render(ui(initial))
  return {
    ...result,
    el: result.container.firstElementChild as HTMLElement,
    rerender: (props: ButtonProps) => result.rerender(ui(props)),
  }
}

afterEach(() => vi.unstubAllGlobals())

describe('Button', () => {
  it('gates every variant of hover and active feedback on the enabled state', () => {
    const disabledStates = [{ disabled: true }, { 'aria-disabled': true }] as const
    for (const variant of VARIANTS) {
      for (const state of disabledStates) {
        const button = renderButton({ variant, ...state }).el
        expect(button).toHaveClass(/^not-disabled:not-aria-disabled:hover:/)
        expect(button).toHaveClass(/^not-disabled:not-aria-disabled:active:/)
        expect(button).not.toHaveClass(/^(?!not-disabled:not-aria-disabled:)(?:.*:)?(?:hover|active):/)
      }
    }
  })

  it('mirrors hover mode to data-hover and applies brighten, darken, none, and glow feedback', () => {
    const auto = renderButton().el
    const brighten = renderButton({ hover: 'brighten' }).el
    const darken = renderButton({ hover: 'darken' }).el
    const none = renderButton({ hover: 'none' }).el
    const glow = renderButton({ hover: 'glow' }).el

    expect(auto).toHaveAttribute('data-hover', 'auto')
    expect(auto).toHaveClass(/^not-disabled:not-aria-disabled:hover:bg-/)
    expect(brighten).toHaveAttribute('data-hover', 'brighten')
    expect(darken).toHaveAttribute('data-hover', 'darken')
    expect(brighten).toHaveClass(/:hover:brightness-.*--minis-button-hover-brighten/)
    expect(darken).toHaveClass(/:hover:brightness-.*--minis-button-hover-darken/)
    expect(none).toHaveAttribute('data-hover', 'none')
    expect(none).not.toHaveClass(/(?:^|:)hover:/)
    expect(glow).toHaveAttribute('data-hover', 'glow')
    expect(glow).not.toHaveClass(/(?:^|:)hover:/)
    expect(glow).toHaveClass(/^not-disabled:not-aria-disabled:active:/)
  })

  it('renders native and polymorphic buttons with props, ref, size minimums, and no variant attributes', () => {
    const ref = createRef<HTMLButtonElement>()
    const button = renderButton({ ref, id: 'x', 'aria-label': 'y', children: 'Hello' }).el as HTMLButtonElement
    expect(button.tagName).toBe('BUTTON')
    expect(button).toHaveAttribute('data-slot', 'button')
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveTextContent('Hello')
    expect(button).toHaveAttribute('id', 'x')
    expect(button).toHaveAttribute('aria-label', 'y')
    expect(ref.current).toBe(button)
    expect(button).not.toHaveAttribute('variant')
    expect(button).not.toHaveAttribute('size')

    const variantButton = renderButton({ variant: 'secondary', size: 'sm' }).el
    expect(variantButton).not.toHaveAttribute('variant')
    expect(variantButton).not.toHaveAttribute('size')
    expect(variantButton).toHaveClass('min-h-control-sm')
    for (const size of ['sm', 'md', 'lg'] as const) {
      expect(renderButton({ size }).el).toHaveClass(`min-h-control-${size}`)
    }
    expect(renderButton().el).toHaveClass('min-h-control-md')

    const anchor = renderButton({ Component: 'a', href: '#button' }).el as HTMLAnchorElement
    expect(anchor.tagName).toBe('A')
    expect(anchor).toHaveAttribute('data-slot', 'button')
    expect(anchor).not.toHaveAttribute('type')
    expect(anchor).toHaveAttribute('href', '#button')

    // @ts-expect-error invalid variant
    render(<Button variant="link">Hi</Button>)
    // @ts-expect-error invalid size
    render(<Button size="xl">Hi</Button>)
  })

  it('blocks clicks while exposing native disabled and busy state', () => {
    const disabledClick = vi.fn()
    const disabled = renderButton({ disabled: true, onClick: disabledClick }).el as HTMLButtonElement
    expect(disabled).toBeDisabled()
    fireEvent.click(disabled)
    expect(disabledClick).not.toHaveBeenCalled()

    const loadingClick = vi.fn()
    const button = renderButton({ loading: true, onClick: loadingClick }).el as HTMLButtonElement
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    const spinner = button.querySelector('[data-slot="spinner"]') as HTMLElement
    expect(spinner).not.toBeNull()
    expect(spinner).toHaveAttribute('aria-hidden', 'true')
    fireEvent.click(button)
    expect(loadingClick).not.toHaveBeenCalled()
  })

  it('keeps disabled anchors on their href and blocks click navigation', () => {
    window.location.hash = ''
    const onClick = vi.fn()
    const anchor = renderButton({ Component: 'a', href: '#button', disabled: true, onClick }).el as HTMLAnchorElement
    expect(anchor).toHaveAttribute('aria-disabled', 'true')
    expect(anchor).not.toHaveAttribute('disabled')
    expect(anchor).toHaveAttribute('href', '#button')
    fireEvent.click(anchor)
    expect(onClick).not.toHaveBeenCalled()
    expect(window.location.hash).not.toBe('#button')
  })

  it('overrides conflicting caller aria-disabled values when disabled or loading', () => {
    for (const conflict of [false, 'false'] as const) {
      for (const state of ['disabled', 'loading'] as const) {
        const onClick = vi.fn()
        const stateProps = state === 'disabled' ? { disabled: true } : { loading: true }
        const anchor = renderButton({
          Component: 'a',
          href: '#conflict',
          ...stateProps,
          'aria-disabled': conflict,
          onClick,
        }).el as HTMLAnchorElement
        expect(anchor, `${state} anchor ${String(conflict)}`).toHaveAttribute('aria-disabled', 'true')
        expect(anchor).not.toHaveAttribute('aria-disabled', 'false')
        fireEvent.click(anchor)
        expect(onClick).not.toHaveBeenCalled()

        const button = renderButton({ ...stateProps, 'aria-disabled': conflict, onClick }).el as HTMLButtonElement
        expect(button, `${state} button ${String(conflict)}`).toHaveAttribute('aria-disabled', 'true')
        expect(button).toBeDisabled()
      }
    }

    const enabled = renderButton({ Component: 'a', href: '#enabled', 'aria-disabled': false }).el
    expect(enabled).toHaveAttribute('aria-disabled', 'false')
  })

  it('writes only provided gradient and gradient.hover properties and ignores them outside the gradient variant', () => {
    const el = renderButton({
      variant: 'gradient',
      gradient: { from: '#facc15', to: 'var(--brand)', deg: 45 },
    }).el
    expect(cssVar(el, 'gradient-from')).toBe('#facc15')
    expect(cssVar(el, 'gradient-to')).toBe('var(--brand)')
    expect(cssVar(el, 'gradient-deg')).toBe('45deg')

    const partial = renderButton({ variant: 'gradient', gradient: { deg: 90 } }).el
    expect(cssVar(partial, 'gradient-deg')).toBe('90deg')
    expect(cssVar(partial, 'gradient-from')).toBe('')

    const empty = renderButton({ variant: 'gradient', gradient: {} }).el
    expect(empty.style.length).toBe(0)

    const ignored = renderButton({ variant: 'primary', gradient: { from: '#facc15' } }).el
    expect(cssVar(ignored, 'gradient-from')).toBe('')

    const hover = renderButton({
      variant: 'gradient',
      gradient: { from: '#2563eb', to: '#1d4ed8', hover: { to: '#60a5fa', deg: 90 } },
    }).el
    expect(hover).toHaveAttribute('data-hover', 'auto')
    expect(cssVar(hover, 'gradient-hover-from')).toBe('')
    expect(cssVar(hover, 'gradient-hover-to')).toBe('#60a5fa')
    expect(cssVar(hover, 'gradient-hover-deg')).toBe('90deg')

    const partialHover = renderButton({ variant: 'gradient', gradient: { hover: { from: '#60a5fa' } } }).el
    expect(cssVar(partialHover, 'gradient-hover-from')).toBe('#60a5fa')

    const ignoredHover = renderButton({ variant: 'primary', gradient: { hover: { from: '#60a5fa' } } }).el
    expect(cssVar(ignoredHover, 'gradient-hover-from')).toBe('')
  })

  it('applies gradient hover stops only under auto gradient hover and overrides them in explicit modes', () => {
    const autoHoverStops =
      /:hover:bg-\[linear-gradient\(.*--minis-button-gradient-hover-from.*--minis-button-gradient-hover-to/
    const { el: auto, rerender } = renderButton({
      variant: 'gradient',
      gradient: { hover: { from: '#2563eb', to: '#60a5fa', deg: 90 } },
    })
    expect(auto).toHaveAttribute('data-hover', 'auto')
    expect(auto).toHaveClass(autoHoverStops)
    expect(cssVar(auto, 'gradient-hover-from')).toBe('#2563eb')
    expect(cssVar(auto, 'gradient-hover-to')).toBe('#60a5fa')
    expect(cssVar(auto, 'gradient-hover-deg')).toBe('90deg')

    rerender({ variant: 'gradient', hover: 'brighten', gradient: { hover: { to: '#7c3aed' } } })
    expect(auto).toHaveAttribute('data-hover', 'brighten')
    expect(auto).not.toHaveClass(autoHoverStops)
    expect(cssVar(auto, 'gradient-hover-from')).toBe('')
    expect(cssVar(auto, 'gradient-hover-to')).toBe('')
    expect(cssVar(auto, 'gradient-hover-deg')).toBe('')

    rerender({ variant: 'gradient', gradient: { hover: { to: '#7c3aed' } } })
    expect(auto).toHaveAttribute('data-hover', 'auto')
    expect(auto).toHaveClass(autoHoverStops)
    expect(cssVar(auto, 'gradient-hover-from')).toBe('')
    expect(cssVar(auto, 'gradient-hover-to')).toBe('#7c3aed')
    expect(cssVar(auto, 'gradient-hover-deg')).toBe('')

    const flow = renderButton({
      variant: 'gradient',
      effect: 'flow',
      gradient: { from: '#1d4ed8', hover: { to: '#7c3aed', deg: 90 } },
    }).el
    expect(flow).toHaveAttribute('data-effect', 'flow')
    expect(flow).toHaveAttribute('data-hover', 'auto')
    expect(cssVar(flow, 'gradient-hover-to')).toBe('#7c3aed')
    expect(cssVar(flow, 'gradient-hover-deg')).toBe('90deg')

    for (const mode of ['brighten', 'darken', 'none', 'glow'] as const) {
      const button = renderButton({
        variant: 'gradient',
        hover: mode,
        gradient: { hover: { to: '#7c3aed' } },
      }).el
      expect(button).toHaveAttribute('data-hover', mode)
      expect(cssVar(button, 'gradient-hover-to')).toBe('')
      expect(cssVar(button, 'gradient-hover-deg')).toBe('')
    }
  })

  it('lets caller className override recipe utilities', () => {
    const button = renderButton({ className: 'bg-secondary' }).el
    expect(button).toHaveClass('bg-secondary')
    expect(button).not.toHaveClass('bg-primary')
  })

  it('configures effect kind, trigger, duration, and color, and ignores flow outside gradient', () => {
    const sheen = renderButton({ effect: 'sheen' }).el
    expect(sheen).toHaveAttribute('data-effect', 'sheen')
    expect(sheen).toHaveAttribute('data-effect-trigger', 'always')

    const configured = renderButton({
      effect: { kind: 'border', trigger: 'hover', duration: 1200, color: 'rgb(0 255 0 / 0.5)' },
    }).el
    expect(configured).toHaveAttribute('data-effect', 'border')
    expect(configured).toHaveAttribute('data-effect-trigger', 'hover')
    expect(cssVar(configured, 'effect-duration')).toBe('1200ms')
    expect(cssVar(configured, 'effect-color')).toBe('rgb(0 255 0 / 0.5)')

    expect(renderButton({ effect: 'flow' }).el).not.toHaveAttribute('data-effect')
    expect(renderButton({ variant: 'gradient', effect: 'flow' }).el).toHaveAttribute('data-effect', 'flow')
  })

  it('merges caller style after gradient and effect variables, preserves zero values, and clears inactive styles on rerender', () => {
    const gradient = { deg: 0, hover: { deg: 0 } }
    const effect = { kind: 'flow' as const, duration: 0, color: 'red' }
    const { el: button, rerender } = renderButton({
      variant: 'gradient',
      effect,
      style: { borderRadius: '2rem' },
      gradient,
    })
    expect(button.style.borderRadius).toBe('2rem')
    expect(cssVar(button, 'gradient-deg')).toBe('0deg')
    expect(cssVar(button, 'gradient-hover-deg')).toBe('0deg')
    expect(cssVar(button, 'effect-duration')).toBe('0ms')
    expect(cssVar(button, 'effect-color')).toBe('red')
    expect(button).toHaveAttribute('data-effect-trigger', 'always')

    rerender({ gradient, effect })
    expect(button).not.toHaveAttribute('data-effect')
    expect(button).not.toHaveAttribute('data-effect-trigger')
    expect(button.style.borderRadius).toBe('')
    expect(cssVar(button, 'gradient-deg')).toBe('')
    expect(cssVar(button, 'gradient-hover-deg')).toBe('')
    expect(cssVar(button, 'effect-duration')).toBe('')
    expect(cssVar(button, 'effect-color')).toBe('')
  })

  it('picks gradient contrast tokens while honoring explicit foreground', () => {
    const light = renderButton({
      variant: 'gradient',
      autoContrast: true,
      gradient: { from: '#facc15', to: '#fde68a' },
    }).el
    expect(cssVar(light, 'foreground')).toBe('var(--minis-contrast-dark)')

    const dark = renderButton({
      variant: 'gradient',
      autoContrast: true,
      gradient: { from: '#2563eb', to: '#1d4ed8' },
    }).el
    expect(cssVar(dark, 'foreground')).toBe('var(--minis-contrast-light)')

    const primaryOnly = renderButton({ autoContrast: true, gradient: { from: '#facc15' } }).el
    expect(cssVar(primaryOnly, 'foreground')).toBe('')

    const override = renderButton({
      variant: 'gradient',
      autoContrast: true,
      foreground: '#111827',
      gradient: { from: '#facc15' },
    }).el
    expect(cssVar(override, 'foreground')).toBe('#111827')
  })

  it('resolves supported wide-gamut gradient stops for contrast', () => {
    const light = renderButton({
      variant: 'gradient',
      autoContrast: true,
      gradient: { from: 'oklch(0.9 0.1 90)', to: 'oklch(0.85 0.1 90)' },
    }).el
    expect(cssVar(light, 'foreground')).toBe('var(--minis-contrast-dark)')

    const dark = renderButton({
      variant: 'gradient',
      autoContrast: true,
      gradient: { from: 'oklch(0.3 0.08 260)', to: 'oklab(0.35 0.02 -0.02)' },
    }).el
    expect(cssVar(dark, 'foreground')).toBe('var(--minis-contrast-light)')
  })

  it('keeps the variant foreground for translucent, unresolved, or unknown stops', () => {
    const translucent = [
      { from: 'rgb(250 204 21 / 0.5)', to: 'rgb(250 204 21)' },
      { from: '#facc1580', to: '#facc15' },
      { from: '#facc15', to: 'oklch(0.9 0.1 90 / 0.5)' },
    ]
    for (const gradient of translucent) {
      expect(cssVar(renderButton({ variant: 'gradient', autoContrast: true, gradient }).el, 'foreground')).toBe('')
    }

    const unresolved = [
      undefined,
      { from: '#facc15' },
      { from: '#000000' },
      { from: 'var(--brand)', to: '#facc15' },
      { from: 'not-a-color(1 2 3)', to: '#facc15' },
    ]
    for (const gradient of unresolved) {
      expect(cssVar(renderButton({ variant: 'gradient', autoContrast: true, gradient }).el, 'foreground')).toBe('')
    }
  })

  it('preserves React 19 callback ref cleanup on rerender and unmount', () => {
    const events: string[] = []
    const nodes: (HTMLButtonElement | null)[] = []
    const first = (node: HTMLButtonElement | null) => {
      nodes.push(node)
      return () => {
        events.push('first')
      }
    }
    const second = (node: HTMLButtonElement | null) => {
      nodes.push(node)
      return () => {
        events.push('second')
      }
    }
    const { rerender, unmount } = render(<Button ref={first}>Hi</Button>)
    rerender(<Button ref={second}>Hi</Button>)
    unmount()

    expect(events).toEqual(['first', 'second'])
    expect(nodes).toHaveLength(2)
    expect(nodes.every((node) => node !== null)).toBe(true)
  })

  it('re-probes token stops on theme attribute changes and stops observing on unmount', () => {
    class StubMutationObserver {
      static instances: StubMutationObserver[] = []
      callback: MutationCallback
      targets: Node[] = []
      disconnected = false
      constructor(callback: MutationCallback) {
        this.callback = callback
        StubMutationObserver.instances.push(this)
      }
      observe(target: Node): void {
        this.targets.push(target)
      }
      disconnect(): void {
        this.disconnected = true
      }
      takeRecords(): MutationRecord[] {
        return []
      }
    }
    vi.stubGlobal('MutationObserver', StubMutationObserver)
    const { el, rerender, unmount } = renderButton({ variant: 'gradient', autoContrast: true })
    expect(StubMutationObserver.instances).toHaveLength(1)
    const observer = StubMutationObserver.instances[0]!
    expect(observer.targets.length).toBeGreaterThan(0)

    const appendChild = vi.spyOn(el, 'appendChild')
    act(() => observer.callback([], observer as unknown as MutationObserver))
    expect(appendChild.mock.calls.length).toBe(4)
    expect(cssVar(el, 'foreground')).toBe('')

    rerender({ variant: 'gradient', autoContrast: true, gradient: { from: '#fff', to: '#eee' } })
    expect(observer.disconnected).toBe(true)
    expect(cssVar(el, 'foreground')).toBe('var(--minis-contrast-dark)')
    rerender({ variant: 'gradient', autoContrast: true, foreground: 'red' })
    expect(cssVar(el, 'foreground')).toBe('red')
    expect(StubMutationObserver.instances).toHaveLength(1)

    rerender({ variant: 'gradient', autoContrast: true })
    expect(cssVar(el, 'foreground')).toBe('')
    expect(StubMutationObserver.instances).toHaveLength(2)
    unmount()
    expect(StubMutationObserver.instances[1]?.disconnected).toBe(true)
  })

  it('colors the glow from gradient settings only while hover is glow', () => {
    const colorOf = (props: ButtonProps) => cssVar(renderButton(props).el, 'glow-color')
    expect(colorOf({ hover: 'glow', gradient: { glow: '#facc15' } })).toBe('#facc15')
    expect(colorOf({ variant: 'gradient', hover: 'glow', gradient: { glow: 'var(--brand)' } })).toBe('var(--brand)')
    expect(colorOf({ hover: 'glow', disabled: true, gradient: { glow: '#facc15' } })).toBe('#facc15')
    for (const mode of ['auto', 'brighten', 'none'] as const) {
      expect(colorOf({ variant: 'gradient', hover: mode, gradient: { glow: '#facc15' } }), mode).toBe('')
    }
  })

  it('writes valid glow settings, ignores invalid timings, and clears stale settings on rerender', () => {
    const glow = { color: '#fde68a', delay: { enter: 120, exit: 240 }, duration: 450 }
    const { el: button, rerender } = renderButton({
      hover: 'glow',
      gradient: { glow },
      effect: { kind: 'sheen', duration: 900 },
    })
    const settings = () =>
      ['color', 'enter-delay', 'exit-delay', 'duration'].map((name) => cssVar(button, `glow-${name}`))
    expect(settings()).toEqual(['#fde68a', '120ms', '240ms', '450ms'])
    expect(cssVar(button, 'effect-duration')).toBe('900ms')

    rerender({ variant: 'gradient', hover: 'glow', gradient: { glow: { delay: { exit: 0 }, duration: 0 } } })
    expect(settings()).toEqual(['', '', '0ms', '0ms'])
    rerender({ hover: 'glow', gradient: { glow: { delay: { enter: 0 } } } })
    expect(settings()).toEqual(['', '0ms', '', ''])
    rerender({ hover: 'glow', gradient: { glow: 'red' } })
    expect(settings()).toEqual(['red', '', '', ''])
    rerender({ hover: 'glow', gradient: { glow: {} } })
    expect(settings()).toEqual(['', '', '', ''])
    rerender({ hover: 'none', gradient: { glow } })
    expect(settings()).toEqual(['', '', '', ''])

    const invalidButton = renderButton({
      hover: 'glow',
      gradient: { glow: { delay: { enter: -1, exit: Infinity }, duration: NaN } },
    }).el
    expect(cssVar(invalidButton, 'glow-enter-delay')).toBe('')
    expect(cssVar(invalidButton, 'glow-exit-delay')).toBe('')
    expect(cssVar(invalidButton, 'glow-duration')).toBe('')
  })

  describe('cursor glow', () => {
    function place(el: HTMLElement) {
      return vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
        x: 100,
        y: 50,
        width: 200,
        height: 40,
        top: 50,
        right: 300,
        bottom: 90,
        left: 100,
        toJSON: () => ({}),
      } as DOMRect)
    }

    function stubFrames(firstHandle = 1) {
      const frames: FrameRequestCallback[] = []
      const cancelled: number[] = []
      let next = firstHandle
      vi.stubGlobal(
        'requestAnimationFrame',
        vi.fn((callback: FrameRequestCallback) => {
          frames.push(callback)
          return next++
        }),
      )
      vi.stubGlobal('cancelAnimationFrame', (handle: number) => {
        cancelled.push(handle)
      })
      return {
        frames,
        cancelled,
        paint: () => {
          act(() => {
            const queued = frames.splice(0)
            for (const [index, frame] of queued.entries()) frame(index * 16)
          })
        },
      }
    }

    function glowVars(el: HTMLElement) {
      return {
        x: cssVar(el, 'cursor-x'),
        y: cssVar(el, 'cursor-y'),
        opacity: cssVar(el, 'glow-opacity'),
      }
    }

    const NO_GLOW = { x: '', y: '', opacity: '' }

    it('writes mouse and pen positions relative to the root and tracks moves bubbling from content slots', () => {
      const { frames, paint } = stubFrames()
      const el = renderButton({ hover: 'glow', before: 'icon' }).el
      place(el)

      fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
      paint()
      expect(glowVars(el)).toEqual({ x: '30px', y: '10px', opacity: '1' })
      expect(frames).toHaveLength(0)

      fireEvent.pointerMove(el, { pointerType: 'pen', clientX: 100, clientY: 90 })
      expect(frames).toHaveLength(1)
      paint()
      expect(glowVars(el)).toEqual({ x: '0px', y: '40px', opacity: '1' })

      const label = el.querySelector('[data-slot="button-label"]') as HTMLElement
      fireEvent.pointerMove(label, { pointerType: 'mouse', clientX: 160, clientY: 70 })
      paint()
      expect(glowVars(el)).toEqual({ x: '60px', y: '20px', opacity: '1' })
    })

    it('writes on the event itself when the view has no animation frame budget', () => {
      vi.stubGlobal('requestAnimationFrame', undefined)
      vi.stubGlobal('cancelAnimationFrame', undefined)
      const el = renderButton({ hover: 'glow' }).el
      place(el)

      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
      expect(glowVars(el)).toEqual({ x: '30px', y: '10px', opacity: '1' })

      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 60 })
      expect(glowVars(el)).toEqual({ x: '50px', y: '10px', opacity: '1' })
    })

    it('ignores touch and unknown pointer types without reading layout', () => {
      const { frames, paint } = stubFrames()
      const el = renderButton({ hover: 'glow' }).el
      const rect = place(el)

      fireEvent.pointerEnter(el, { pointerType: 'touch', clientX: 130, clientY: 60 })
      fireEvent.pointerMove(el, { pointerType: 'touch', clientX: 140, clientY: 60 })
      fireEvent.pointerMove(el, { clientX: 150, clientY: 60 })
      paint()
      expect(frames).toHaveLength(0)
      expect(glowVars(el)).toEqual(NO_GLOW)
      expect(rect).not.toHaveBeenCalled()

      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 60 })
      paint()
      expect(glowVars(el)).toEqual({ x: '50px', y: '10px', opacity: '1' })
    })

    it('coalesces moves into one animation frame that writes the latest position', () => {
      const { frames, paint } = stubFrames()
      const el = renderButton({ hover: 'glow' }).el
      const rect = place(el)

      fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 110, clientY: 60 })
      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 120, clientY: 60 })
      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 70 })
      expect(requestAnimationFrame).toHaveBeenCalledTimes(1)
      expect(rect).not.toHaveBeenCalled()
      expect(glowVars(el)).toEqual(NO_GLOW)

      paint()
      expect(rect).toHaveBeenCalledTimes(1)
      expect(glowVars(el)).toEqual({ x: '30px', y: '20px', opacity: '1' })

      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 70 })
      expect(requestAnimationFrame).toHaveBeenCalledTimes(2)
      expect(frames).toHaveLength(1)
      paint()
      expect(rect).toHaveBeenCalledTimes(2)
      expect(glowVars(el)).toEqual({ x: '50px', y: '20px', opacity: '1' })
    })

    it('fades the glow at the last position on pointerleave, pointercancel, and blur, then tracks again', () => {
      const { paint } = stubFrames()
      const fades = [
        { name: 'pointerleave', fire: (el: HTMLElement) => fireEvent.pointerLeave(el) },
        { name: 'pointercancel', fire: (el: HTMLElement) => fireEvent.pointerCancel(el) },
        { name: 'blur', fire: (el: HTMLElement) => fireEvent.blur(el) },
      ]
      for (const { name, fire } of fades) {
        const el = renderButton({ hover: 'glow' }).el
        place(el)
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
        paint()
        expect(glowVars(el).opacity, name).toBe('1')

        fire(el)
        expect(glowVars(el), name).toEqual({ x: '30px', y: '10px', opacity: '' })

        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 60 })
        expect(glowVars(el), `${name} pre-frame`).toEqual({ x: '30px', y: '10px', opacity: '' })
        paint()
        expect(glowVars(el), `${name} re-entry`).toEqual({ x: '50px', y: '10px', opacity: '1' })
      }
    })

    it('cancels pending frames on leave and when loading starts, including handle zero', () => {
      const first = stubFrames()
      const { el, unmount } = renderButton({ hover: 'glow' })
      place(el)
      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
      expect(first.frames).toHaveLength(1)
      fireEvent.pointerLeave(el)
      expect(first.cancelled).toEqual([1])
      expect(glowVars(el)).toEqual(NO_GLOW)
      unmount()

      const zero = stubFrames(0)
      const { el: button, rerender } = renderButton({ hover: 'glow' })
      fireEvent.pointerMove(button, { pointerType: 'mouse', clientX: 10 })
      fireEvent.pointerMove(button, { pointerType: 'mouse', clientX: 20 })
      expect(zero.frames).toHaveLength(1)
      rerender({ hover: 'glow', loading: true })
      expect(zero.cancelled).toEqual([0])
      expect(glowVars(button)).toEqual(NO_GLOW)
    })

    it('keeps position vars through a fade and clears them on full reset paths', () => {
      const { paint } = stubFrames()
      const resets = [
        { name: 'disabled', props: { disabled: true } },
        { name: 'loading', props: { loading: true } },
        { name: 'aria-disabled', props: { 'aria-disabled': true } },
      ] as const
      for (const { name, props } of resets) {
        const { el, rerender } = renderButton({ Component: 'a', href: '#glow', hover: 'glow' })
        place(el)
        fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
        paint()
        expect(glowVars(el), name).toEqual({ x: '30px', y: '10px', opacity: '1' })
        fireEvent.pointerLeave(el)
        expect(glowVars(el), `${name} fade`).toEqual({ x: '30px', y: '10px', opacity: '' })

        rerender({ Component: 'a', href: '#glow', hover: 'glow', ...props })
        expect(glowVars(el), name).toEqual(NO_GLOW)
        rerender({ Component: 'a', href: '#glow', hover: 'glow' })
        expect(glowVars(el), `${name} re-enable`).toEqual(NO_GLOW)
      }

      const { el: modeEl, rerender: rerenderMode } = renderButton({ hover: 'glow' })
      place(modeEl)
      fireEvent.pointerMove(modeEl, { pointerType: 'mouse', clientX: 140, clientY: 70 })
      paint()
      fireEvent.pointerLeave(modeEl)
      expect(glowVars(modeEl)).toEqual({ x: '40px', y: '20px', opacity: '' })
      rerenderMode({ hover: 'auto' })
      expect(glowVars(modeEl)).toEqual(NO_GLOW)
    })

    it('clears retained fade positions and cancels pending frames on unmount', () => {
      const first = stubFrames()
      const { el, unmount } = renderButton({ hover: 'glow' })
      place(el)
      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 140, clientY: 70 })
      first.paint()
      fireEvent.pointerLeave(el)
      expect(glowVars(el)).toEqual({ x: '40px', y: '20px', opacity: '' })
      unmount()
      expect(glowVars(el)).toEqual(NO_GLOW)

      const second = stubFrames()
      const { el: pendingEl, unmount: unmountPending } = renderButton({ hover: 'glow' })
      place(pendingEl)
      fireEvent.pointerMove(pendingEl, { pointerType: 'mouse', clientX: 130, clientY: 60 })
      expect(second.frames).toHaveLength(1)
      unmountPending()
      expect(second.cancelled).toEqual([1])
    })

    it('never tracks disabled, loading, or aria-disabled controls', () => {
      const { frames, paint } = stubFrames()
      const els = [
        renderButton({ hover: 'glow', disabled: true }).el,
        renderButton({ hover: 'glow', loading: true }).el,
        renderButton({ Component: 'a', href: '#glow', hover: 'glow', disabled: true }).el,
        renderButton({ Component: 'a', href: '#glow', hover: 'glow', 'aria-disabled': true }).el,
        renderButton({ Component: 'a', href: '#glow', hover: 'glow', 'aria-disabled': 'true' }).el,
      ]
      for (const el of els) expect(el).toHaveAttribute('aria-disabled', 'true')

      for (const el of els) {
        const rect = place(el)
        fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
        fireEvent.pointerMove(el, { pointerType: 'pen', clientX: 140, clientY: 60 })
        paint()
        expect(glowVars(el)).toEqual(NO_GLOW)
        expect(rect).not.toHaveBeenCalled()
      }
      expect(frames).toHaveLength(0)
    })

    it('clears tracked glow and stops tracking when disabled or aria-disabled flips, including string forms', () => {
      const { frames, paint } = stubFrames()
      const anchor = (ariaDisabled: boolean | 'true' | 'false' | undefined): ButtonProps => ({
        Component: 'a',
        href: '#aria-glow',
        hover: 'glow',
        'aria-disabled': ariaDisabled,
      })
      const { el, rerender } = renderButton(anchor(undefined))
      place(el)
      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
      paint()
      expect(glowVars(el)).toEqual({ x: '30px', y: '10px', opacity: '1' })

      rerender(anchor(true))
      expect(el).toHaveAttribute('aria-disabled', 'true')
      expect(glowVars(el)).toEqual(NO_GLOW)

      rerender(anchor(false))
      expect(glowVars(el)).toEqual(NO_GLOW)
      paint()
      expect(glowVars(el)).toEqual(NO_GLOW)
      expect(frames).toHaveLength(0)
      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 60 })
      paint()
      expect(glowVars(el)).toEqual({ x: '50px', y: '10px', opacity: '1' })

      rerender(anchor(true))
      expect(glowVars(el)).toEqual(NO_GLOW)
      const rect = place(el)
      rect.mockClear()
      fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 150, clientY: 60 })
      fireEvent.pointerMove(el, { pointerType: 'pen', clientX: 160, clientY: 60 })
      paint()
      expect(glowVars(el)).toEqual(NO_GLOW)
      expect(rect).not.toHaveBeenCalled()

      rerender(anchor('false'))
      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 60 })
      paint()
      expect(glowVars(el)).toEqual({ x: '50px', y: '10px', opacity: '1' })

      rerender(anchor('true'))
      expect(glowVars(el)).toEqual(NO_GLOW)

      const buttonView = renderButton({ hover: 'glow' })
      place(buttonView.el)
      fireEvent.pointerMove(buttonView.el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
      paint()
      expect(glowVars(buttonView.el)).toEqual({ x: '30px', y: '10px', opacity: '1' })
      buttonView.rerender({ hover: 'glow', disabled: true })
      expect(glowVars(buttonView.el)).toEqual(NO_GLOW)
      buttonView.rerender({ hover: 'glow' })
      expect(glowVars(buttonView.el)).toEqual(NO_GLOW)
      buttonView.unmount()
    })

    it('does not re-render while tracking', () => {
      const { paint } = stubFrames()
      let commits = 0
      const { container } = render(
        <Profiler
          id="glow"
          onRender={() => {
            commits += 1
          }}
        >
          <Button hover="glow">Hi</Button>
        </Profiler>,
      )
      const el = container.firstElementChild as HTMLElement
      place(el)
      const mounted = commits

      fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 140, clientY: 60 })
      paint()
      expect(glowVars(el).opacity).toBe('1')
      fireEvent.pointerLeave(el)
      expect(glowVars(el)).toEqual({ x: '40px', y: '10px', opacity: '' })
      expect(commits).toBe(mounted)
    })

    it('runs the caller handlers first and keeps them when tracking is skipped', () => {
      const { paint } = stubFrames()
      const calls: string[] = []
      let el!: HTMLElement
      const reads = (name: string) => () => {
        calls.push(`${name}:${cssVar(el, 'glow-opacity') || '-'}`)
      }
      const onPointerDown = vi.fn()
      el = renderButton({
        hover: 'glow',
        onPointerEnter: reads('enter'),
        onPointerMove: reads('move'),
        onPointerDown,
        onPointerLeave: reads('leave'),
        onPointerCancel: reads('cancel'),
        onBlur: reads('blur'),
      }).el
      place(el)

      fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
      expect(calls).toEqual(['enter:-'])
      paint()
      calls.length = 0

      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 140, clientY: 60 })
      fireEvent.pointerDown(el, { pointerType: 'mouse' })
      expect(calls).toEqual(['move:1'])
      expect(onPointerDown).toHaveBeenCalledTimes(1)
      calls.length = 0

      fireEvent.pointerLeave(el)
      expect(calls).toEqual(['leave:1'])
      expect(glowVars(el)).toEqual({ x: '30px', y: '10px', opacity: '' })
      calls.length = 0
      fireEvent.pointerCancel(el)
      expect(calls).toEqual(['cancel:-'])
      calls.length = 0
      fireEvent.blur(el)
      expect(calls).toEqual(['blur:-'])

      const forwarded = {
        onPointerEnter: vi.fn(),
        onPointerMove: vi.fn(),
        onPointerDown: vi.fn(),
        onPointerLeave: vi.fn(),
        onPointerCancel: vi.fn(),
        onBlur: vi.fn(),
      }
      const blockedEl = renderButton({ hover: 'glow', disabled: true, ...forwarded }).el
      fireEvent.pointerEnter(blockedEl, { pointerType: 'mouse' })
      fireEvent.pointerMove(blockedEl, { pointerType: 'touch' })
      fireEvent.pointerDown(blockedEl)
      fireEvent.pointerLeave(blockedEl)
      fireEvent.pointerCancel(blockedEl)
      fireEvent.blur(blockedEl)
      paint()
      for (const handler of Object.values(forwarded)) {
        expect(handler).toHaveBeenCalledTimes(1)
      }
      expect(glowVars(blockedEl)).toEqual(NO_GLOW)
    })

    it('keeps the highlight static under prefers-reduced-motion and resumes tracking when it clears', () => {
      const listeners: (() => void)[] = []
      const query = {
        matches: true,
        addEventListener: vi.fn((_type: string, listener: () => void) => {
          listeners.push(listener)
        }),
        removeEventListener: vi.fn(),
      }
      const matchMedia = vi.fn(() => query)
      vi.stubGlobal('matchMedia', matchMedia)
      const { frames, paint } = stubFrames()
      const { el, unmount } = renderButton({ hover: 'glow' })
      const rect = place(el)
      expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')

      fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 130, clientY: 60 })
      expect(glowVars(el)).toEqual(NO_GLOW)
      paint()
      expect(glowVars(el)).toEqual({ x: '', y: '', opacity: '1' })

      fireEvent.pointerLeave(el)
      expect(glowVars(el), 'reduced leave').toEqual(NO_GLOW)
      fireEvent.pointerEnter(el, { pointerType: 'mouse', clientX: 140, clientY: 60 })
      expect(glowVars(el), 'reduced re-enter pre-frame').toEqual(NO_GLOW)
      paint()
      expect(glowVars(el), 'reduced re-enter').toEqual({ x: '', y: '', opacity: '1' })

      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 150, clientY: 70 })
      expect(frames).toHaveLength(0)
      expect(rect).not.toHaveBeenCalled()

      query.matches = false
      act(() => {
        for (const listener of listeners) listener()
      })
      fireEvent.pointerMove(el, { pointerType: 'mouse', clientX: 160, clientY: 70 })
      expect(frames).toHaveLength(1)
      paint()
      expect(glowVars(el)).toEqual({ x: '60px', y: '20px', opacity: '1' })

      unmount()
      expect(query.removeEventListener).toHaveBeenCalledWith('change', listeners[0])
    })
  })

  describe('toggle mode', () => {
    it('toggles uncontrolled native buttons with aria-pressed and selected styling', () => {
      const onPressedChange = vi.fn()
      const { el } = renderButton({ onPressedChange })
      const button = el as HTMLButtonElement
      expect(button).toHaveAttribute('aria-pressed', 'false')
      fireEvent.click(button)
      expect(button).toHaveAttribute('aria-pressed', 'true')
      expect(onPressedChange).toHaveBeenCalledTimes(1)
      expect(onPressedChange).toHaveBeenLastCalledWith(true)
      expect(button).toHaveClass('ring-inset', 'ring-current')
      fireEvent.click(button)
      expect(button).toHaveAttribute('aria-pressed', 'false')
      expect(onPressedChange).toHaveBeenLastCalledWith(false)
      expect(button).not.toHaveClass('ring-inset')

      const initiallyPressed = renderButton({ defaultPressed: true }).el
      expect(initiallyPressed).toHaveAttribute('aria-pressed', 'true')
      expect(initiallyPressed).toHaveClass('ring-inset')

      const action = renderButton({ onClick: vi.fn() }).el
      expect(action).not.toHaveAttribute('aria-pressed')
      expect(action).not.toHaveClass('ring-inset')

      const gradient = renderButton({ variant: 'gradient', defaultPressed: true }).el
      expect(gradient).toHaveAttribute('aria-pressed', 'true')
      expect(gradient).toHaveClass('aria-pressed:brightness-[0.92]')
    })

    it('honors controlled pressed, refusal, and prop sync without callbacks', () => {
      const onPressedChange = vi.fn()
      const onClick = vi.fn()
      const { el, rerender } = renderButton({ pressed: true, onPressedChange, onClick })
      expect(el).toHaveAttribute('aria-pressed', 'true')
      fireEvent.click(el)
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(onPressedChange).toHaveBeenLastCalledWith(false)
      // Controlled refusal leaves the button pressed.
      expect(el).toHaveAttribute('aria-pressed', 'true')

      rerender({ pressed: true, onPressedChange, onClick, variant: 'secondary' })
      expect(el).toHaveAttribute('aria-pressed', 'true')
      expect(onPressedChange).toHaveBeenCalledTimes(1)

      rerender({ pressed: false, onPressedChange, onClick })
      expect(el).toHaveAttribute('aria-pressed', 'false')
      expect(onPressedChange).toHaveBeenCalledTimes(1)
    })

    it('calls onClick first, cancels on preventDefault, and guards disabled, loading and aria-disabled', () => {
      const order: string[] = []
      const prevented = renderButton({
        onClick: (event) => {
          order.push('click')
          event.preventDefault()
        },
        onPressedChange: () => order.push('pressed'),
      }).el
      fireEvent.click(prevented)
      expect(prevented).toHaveAttribute('aria-pressed', 'false')
      expect(order).toEqual(['click'])

      const onClick = vi.fn(() => {
        order.push('click')
      })
      const onPressedChange = vi.fn(() => {
        order.push('pressed')
      })
      order.length = 0
      const { el } = renderButton({ onClick, onPressedChange })
      fireEvent.click(el)
      expect(el).toHaveAttribute('aria-pressed', 'true')
      expect(order).toEqual(['click', 'pressed'])

      const disabledChange = vi.fn()
      const disabledButton = renderButton({ disabled: true, onPressedChange: disabledChange }).el
      fireEvent.click(disabledButton)
      expect(disabledButton).toHaveAttribute('aria-pressed', 'false')
      expect(disabledChange).not.toHaveBeenCalled()

      const loadingClick = vi.fn()
      const loadingChange = vi.fn()
      const loadingButton = renderButton({ loading: true, onClick: loadingClick, onPressedChange: loadingChange }).el
      fireEvent.click(loadingButton)
      expect(loadingClick).not.toHaveBeenCalled()
      expect(loadingChange).not.toHaveBeenCalled()
      expect(loadingButton).toHaveAttribute('aria-pressed', 'false')

      const ariaDisabledChange = vi.fn()
      const ariaDisabled = renderButton({ 'aria-disabled': true, onPressedChange: ariaDisabledChange }).el
      fireEvent.click(ariaDisabled)
      expect(ariaDisabled).toHaveAttribute('aria-pressed', 'false')
      expect(ariaDisabledChange).not.toHaveBeenCalled()
    })

    it('keeps anchors and custom roots ordinary without leaking toggle props', () => {
      const anchorChange = vi.fn()
      const anchor = renderButton({
        Component: 'a',
        href: '#toggle',
        defaultPressed: true,
        onPressedChange: anchorChange,
        onClick: (event) => event.preventDefault(),
      }).el as HTMLAnchorElement
      expect(anchor).not.toHaveAttribute('aria-pressed')
      expect(anchor).not.toHaveAttribute('defaultpressed')
      fireEvent.click(anchor)
      expect(anchorChange).not.toHaveBeenCalled()

      const customChange = vi.fn()
      const custom = renderButton({
        Component: 'span',
        defaultPressed: true,
        onPressedChange: customChange,
        onClick: () => {},
      }).el as HTMLElement
      expect(custom).not.toHaveAttribute('aria-pressed')
      expect(custom).not.toHaveAttribute('defaultpressed')
      fireEvent.click(custom)
      expect(customChange).not.toHaveBeenCalled()
    })
  })
})
