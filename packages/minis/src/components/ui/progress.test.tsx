import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Progress } from './progress'
import type { ProgressProps } from './progress'

const VALUE_COLOR_FALLBACK = 'bg-[var(--minis-progress-value-fallback)]'
const VALUE_COLOR_MIX = 'supports-[color:color-mix(in_oklab,red,red)]:bg-[var(--minis-progress-value-mix)]'

function rootOf(container: HTMLElement): HTMLElement {
  const root = container.querySelector<HTMLElement>('[data-slot="progress"]')
  expect(root).not.toBeNull()
  return root as HTMLElement
}

function fillOf(container: HTMLElement): HTMLElement {
  const fill = container.querySelector<HTMLElement>('[data-slot="progress-fill"]')
  expect(fill).not.toBeNull()
  return fill as HTMLElement
}

function valueVars(root: HTMLElement) {
  return {
    fallback: root.style.getPropertyValue('--minis-progress-value-fallback'),
    mix: root.style.getPropertyValue('--minis-progress-value-mix'),
  }
}

describe('Progress', () => {
  it('bounds rendered step markers while preserving accessible values', () => {
    const { container, getByRole } = render(<Progress variant="steps" max={1_000_000} value={250_000} />)
    expect(container.querySelectorAll('[data-slot="progress-step"]')).toHaveLength(100)
    const bar = getByRole('progressbar', { name: 'Progress' })
    expect(bar).toHaveAttribute('aria-valuemax', '1000000')
    expect(bar).toHaveAttribute('aria-valuenow', '250000')
  })

  it('uses a default name, honors an explicit label, and normalizes invalid numbers', () => {
    const { getByRole, rerender } = render(<Progress value={25} />)
    expect(getByRole('progressbar', { name: 'Progress' })).toBeInTheDocument()

    rerender(<Progress value={25} aria-label="Upload" />)
    expect(getByRole('progressbar', { name: 'Upload' })).toBeInTheDocument()

    rerender(<Progress value={Number.NaN} max={Number.POSITIVE_INFINITY} />)
    const bar = getByRole('progressbar')
    expect(bar).toHaveAttribute('aria-valuenow', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
  })

  it('maps the value through sorted valueColors stops with color-mix and solid endpoints', () => {
    const stops = [
      { value: 100, color: 'red' },
      { value: 40, color: 'green' },
    ] as const
    const snapshot = stops.map((stop) => ({ ...stop }))
    const { container, rerender } = render(<Progress aria-label="Upload" value={20} valueColors={stops} />)
    const root = rootOf(container)
    const fill = fillOf(container)
    expect(fill).toHaveClass(VALUE_COLOR_FALLBACK, VALUE_COLOR_MIX)
    expect(valueVars(root)).toEqual({ fallback: 'green', mix: 'green' })

    rerender(<Progress aria-label="Upload" value={40} valueColors={stops} />)
    expect(valueVars(rootOf(container))).toEqual({ fallback: 'green', mix: 'green' })

    rerender(<Progress aria-label="Upload" value={70} valueColors={stops} />)
    expect(valueVars(rootOf(container))).toEqual({
      fallback: 'green',
      mix: 'color-mix(in oklab, green 50%, red)',
    })

    rerender(<Progress aria-label="Upload" value={100} valueColors={stops} />)
    expect(valueVars(rootOf(container))).toEqual({ fallback: 'red', mix: 'red' })

    rerender(<Progress aria-label="Upload" value={120} valueColors={stops} />)
    expect(valueVars(rootOf(container))).toEqual({ fallback: 'red', mix: 'red' })
    expect(stops).toEqual(snapshot)
  })

  it('uses value units with a custom max and lets the last duplicate win', () => {
    const { container, rerender } = render(
      <Progress
        aria-label="Upload"
        max={10}
        value={7}
        valueColors={[
          { value: 10, color: 'red' },
          { value: 4, color: 'green' },
        ]}
      />,
    )
    expect(valueVars(rootOf(container)).mix).toBe('color-mix(in oklab, green 50%, red)')
    expect(fillOf(container).style.width).toBe('70%')

    const messy = [
      { value: 100, color: 'red' },
      { value: Number.NaN, color: 'blue' },
      { value: 40, color: 'green' },
      { value: 40, color: 'lime' },
      { value: 60, color: '   ' },
      { value: Number.POSITIVE_INFINITY, color: 'orange' },
    ] as const
    const snapshot = messy.map((stop) => ({ ...stop }))
    rerender(<Progress aria-label="Upload" value={70} valueColors={messy} />)
    expect(valueVars(rootOf(container))).toEqual({
      fallback: 'lime',
      mix: 'color-mix(in oklab, lime 50%, red)',
    })
    expect(messy).toEqual(snapshot)

    rerender(<Progress aria-label="Upload" value={0} valueColors={[{ value: 50, color: 'purple' }]} />)
    expect(valueVars(rootOf(container))).toEqual({ fallback: 'purple', mix: 'purple' })
    rerender(<Progress aria-label="Upload" value={100} valueColors={[{ value: 50, color: 'purple' }]} />)
    expect(valueVars(rootOf(container))).toEqual({ fallback: 'purple', mix: 'purple' })
  })

  it('keeps the legacy completion color when value color modes are absent or invalid', () => {
    const { container, rerender } = render(
      <Progress
        aria-label="Upload"
        color="rgb(1, 2, 3)"
        value={100}
        valueColors={[
          { value: Number.NaN, color: 'red' },
          { value: 50, color: '  ' },
        ]}
      />,
    )
    expect(fillOf(container).style.backgroundColor).toBe('rgb(1, 2, 3)')
    expect(fillOf(container)).not.toHaveClass(VALUE_COLOR_FALLBACK)
    expect(valueVars(rootOf(container))).toEqual({ fallback: '', mix: '' })

    rerender(<Progress aria-label="Upload" color="rgb(1, 2, 3)" value={50} />)
    expect(fillOf(container).style.backgroundColor).toBe('')

    rerender(<Progress aria-label="Upload" color="rgb(1, 2, 3)" gradient="   " value={100} />)
    expect(fillOf(container).style.backgroundColor).toBe('rgb(1, 2, 3)')
    expect(fillOf(container).style.backgroundImage).toBe('')
  })

  it('applies a valid gradient immediately on the bar and prefers valueColors when both are passed', () => {
    const gradient = 'linear-gradient(90deg, #16a34a, #dc2626)'
    const { container, rerender } = render(
      <Progress aria-label="Upload" color="rgb(1, 2, 3)" gradient={gradient} value={100} />,
    )
    const fill = fillOf(container)
    expect(fill.style.backgroundImage).toContain('linear-gradient')
    expect(fill.style.backgroundColor).toBe('')
    expect(fill).not.toHaveClass('bg-success')

    rerender(<Progress aria-label="Upload" value={50} gradient={gradient} />)
    expect(fillOf(container).style.width).toBe('50%')
    expect(fillOf(container).style.backgroundImage).toContain('linear-gradient')

    const both = {
      'aria-label': 'Upload',
      value: 70,
      gradient,
      valueColors: [{ value: 100, color: 'red' }],
    } as unknown as ProgressProps
    rerender(<Progress {...both} />)
    expect(fillOf(container).style.backgroundImage).toBe('')
    expect(valueVars(rootOf(container))).toEqual({ fallback: 'red', mix: 'red' })
    expect(fillOf(container)).toHaveClass(VALUE_COLOR_FALLBACK)

    // valueColors overrides the legacy completion color when valid.
    rerender(
      <Progress aria-label="Upload" color="rgb(1, 2, 3)" value={100} valueColors={[{ value: 100, color: 'red' }]} />,
    )
    expect(fillOf(container).style.backgroundColor).toBe('')
    expect(valueVars(rootOf(container))).toEqual({ fallback: 'red', mix: 'red' })
  })

  it('applies valueColors to completed steps only and ignores gradient on steps', () => {
    const stops = [
      { value: 0, color: 'green' },
      { value: 4, color: 'red' },
    ] as const
    const { container, rerender } = render(
      <Progress aria-label="Checkout" max={4} value={2} variant="steps" valueColors={stops} />,
    )
    const steps = Array.from(container.querySelectorAll<HTMLElement>('[data-slot="progress-step"]'))
    expect(steps).toHaveLength(4)
    for (const step of steps.slice(0, 2)) {
      expect(step).toHaveClass(VALUE_COLOR_FALLBACK, VALUE_COLOR_MIX)
      expect(step.style.backgroundColor).toBe('')
    }
    for (const step of steps.slice(2)) {
      expect(step).toHaveClass('bg-border')
      expect(step).not.toHaveClass(VALUE_COLOR_FALLBACK)
    }
    expect(valueVars(rootOf(container))).toEqual({
      fallback: 'green',
      mix: 'color-mix(in oklab, green 50%, red)',
    })

    rerender(<Progress aria-label="Checkout" max={4} value={4} variant="steps" valueColors={stops} />)
    const completeSteps = Array.from(container.querySelectorAll<HTMLElement>('[data-slot="progress-step"]'))
    for (const step of completeSteps) {
      expect(step).toHaveClass(VALUE_COLOR_FALLBACK, VALUE_COLOR_MIX)
      expect(step).not.toHaveClass('bg-success')
    }
    expect(valueVars(rootOf(container))).toEqual({ fallback: 'red', mix: 'red' })

    rerender(
      <Progress
        aria-label="Checkout"
        gradient="linear-gradient(90deg, green, red)"
        max={4}
        value={2}
        variant="steps"
      />,
    )
    const gradientSteps = Array.from(container.querySelectorAll<HTMLElement>('[data-slot="progress-step"]'))
    for (const step of gradientSteps) {
      expect(step).not.toHaveClass(VALUE_COLOR_FALLBACK)
      expect(step.style.backgroundImage).toBe('')
    }
    expect(gradientSteps[0]).toHaveClass('bg-primary')
    expect(gradientSteps[3]).toHaveClass('bg-border')
  })
})
