import { createRef } from 'react'
import { render } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Spinner } from './spinner'

function compileTimeSpinnerRejections() {
  return [
    // @ts-expect-error center was replaced by the children slot
    <Spinner key="center" center={<span>Upload</span>} />,
    // @ts-expect-error stateIcon was removed; children stay present in every state
    <Spinner key="state-icon" stateIcon={<span>Done</span>} />,
  ]
}

describe('Spinner', () => {
  it('renders a 24px loading ring and a polite atomic status', () => {
    const { container, getByRole } = render(<Spinner size="sm" />)
    const status = getByRole('status', { name: 'Loading' })
    const ring = container.querySelector('[data-slot="spinner-ring"]') as SVGElement
    const track = ring.querySelector('[data-slot="spinner-track"]') as SVGCircleElement
    const arc = ring.querySelector('[data-slot="spinner-loading-arc"]') as SVGGElement

    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toHaveAttribute('aria-atomic', 'true')
    expect(status).toHaveAttribute('data-state', 'loading')
    expect(status).toHaveClass('size-control-sm', 'text-accent')
    expect(ring).toHaveAttribute('viewBox', '0 0 24 24')
    expect(ring).toHaveClass('minis-motion-spinner-ring', 'size-icon-lg')
    expect(track).toHaveAttribute('r', '10')
    expect(track).toHaveAttribute('stroke-width', '2')
    expect(track).toHaveAttribute('opacity', '0.25')
    expect(arc).toHaveClass('minis-motion-spinner-loading-arc')
    expect(arc.querySelector('path')).toHaveAttribute('d', 'M22 12a10 10 0 0 0-10-10')
    expect(container.querySelector('[data-slot="spinner-content"]')).toBeNull()
  })

  it.each([
    { state: 'success' as const, label: 'Success', color: 'text-success' },
    { state: 'error' as const, label: 'Error', color: 'text-destructive' },
  ])('renders a full semantic $state ring and ignores an explicit color', ({ state, label, color }) => {
    const { container, getByRole } = render(<Spinner state={state} color="primary" />)
    const status = getByRole('status', { name: label })
    const ring = container.querySelector('[data-slot="spinner-ring"]') as SVGElement
    const terminalRing = ring.querySelector('[data-slot="spinner-terminal-ring"]') as SVGCircleElement

    expect(status).toHaveClass(color)
    expect(status).not.toHaveClass('text-primary')
    expect(ring).toHaveAttribute('data-state', state)
    expect(ring.querySelector('[data-slot="spinner-track"]')).toBeNull()
    expect(ring.querySelector('[data-slot="spinner-loading-arc"]')).toBeNull()
    expect(terminalRing).toHaveAttribute('r', '10')
    expect(terminalRing).toHaveAttribute('stroke-width', '2')
    expect(terminalRing).toHaveAttribute('pathLength', '1')
    expect(terminalRing).toHaveAttribute('stroke-dasharray', '1')
    expect(terminalRing).toHaveAttribute('stroke-dashoffset', '0')
    expect(terminalRing).toHaveClass('minis-motion-spinner-terminal-ring')
    expect(ring.querySelector('[data-slot="spinner-state-icon"]')).toBeNull()
    expect(ring.querySelector('svg svg')).toBeNull()
  })

  it('keeps decorative children mounted through every state pair and reverses immediately', () => {
    const child = <span data-testid="spinner-child">Upload</span>
    const { container, getByRole, rerender } = render(<Spinner>{child}</Spinner>)
    const content = container.querySelector('[data-slot="spinner-content"]') as HTMLElement
    const childNode = container.querySelector('[data-testid="spinner-child"]')
    const states = ['loading', 'success', 'error'] as const
    const labels = { loading: 'Loading', success: 'Success', error: 'Error' } as const

    expect(content).toHaveAttribute('aria-hidden', 'true')
    expect(content).toHaveClass('pointer-events-none', 'absolute', 'inset-0', 'flex', 'items-center', 'justify-center')
    expect(getByRole('status', { name: 'Loading' }).contains(childNode)).toBe(true)

    for (const from of states) {
      rerender(<Spinner state={from}>{child}</Spinner>)
      for (const to of states) {
        if (to === from) continue
        const previousRing = container.querySelector('[data-slot="spinner-ring"]')
        rerender(<Spinner state={to}>{child}</Spinner>)

        expect(container.querySelector('[data-slot="spinner-ring"]')).not.toBe(previousRing)
        expect(container.querySelector('[data-slot="spinner-content"]')).toBe(content)
        expect(container.querySelector('[data-testid="spinner-child"]')).toBe(childNode)
        expect(getByRole('status', { name: labels[to] }).contains(childNode)).toBe(true)
      }
    }
  })

  it('uses aria-labelledby before aria-label and keeps the state name when children are present', () => {
    const { getByRole, rerender } = render(
      <>
        <span id="external-spinner-label">Upload finished</span>
        <Spinner state="success" aria-labelledby="external-spinner-label" aria-label="Ignored label">
          <span>Upload icon</span>
        </Spinner>
      </>,
    )

    expect(getByRole('status', { name: 'Upload finished' })).toHaveAttribute(
      'aria-labelledby',
      'external-spinner-label',
    )

    rerender(
      <Spinner state="error" aria-label="Sync failed">
        Upload icon
      </Spinner>,
    )
    expect(getByRole('status', { name: 'Sync failed' })).toBeInTheDocument()

    rerender(<Spinner state="error">Upload icon</Spinner>)
    expect(getByRole('status', { name: 'Error' })).toBeInTheDocument()
  })

  it('keeps span refs and native status overrides', () => {
    const ref = createRef<HTMLSpanElement>()
    const { getByRole } = render(
      <Spinner ref={ref} state="error" aria-label="Sync failed" role="note" aria-live="off" aria-atomic={false} />,
    )
    const status = getByRole('note', { name: 'Sync failed' })

    expect(status).toHaveAttribute('aria-live', 'off')
    expect(status).toHaveAttribute('aria-atomic', 'false')
    expect(ref.current).toBe(status)
  })

  it('renders deterministic status markup on the server', () => {
    const markup = renderToStaticMarkup(
      <Spinner state="success">
        <span>Upload</span>
      </Spinner>,
    )

    expect(markup).toContain('role="status"')
    expect(markup).toContain('aria-live="polite"')
    expect(markup).toContain('aria-atomic="true"')
    expect(markup).toContain('aria-label="Success"')
    expect(markup).toContain('data-state="success"')
    expect(markup).toContain('data-slot="spinner-content"')
    expect(markup).toContain('data-slot="spinner-terminal-ring"')
  })

  it('rejects the removed center and stateIcon props', () => {
    expect(compileTimeSpinnerRejections()).toHaveLength(2)
  })
})
