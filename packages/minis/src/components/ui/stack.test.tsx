import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { Stack, stackVariants } from './stack'

describe('Stack', () => {
  it('keeps the exact default output when justify is omitted', () => {
    const { container } = render(<Stack />)
    const node = container.firstElementChild as HTMLElement
    expect(node).toHaveAttribute('data-slot', 'stack')
    expect(node.className).toBe('flex flex-col gap-space-3 items-stretch')
    expect(node.className).toBe(stackVariants())
    expect(node).not.toHaveClass('justify-between')
  })

  it('distributes children between on both the row and column main axis', () => {
    const { getByTestId } = render(
      <>
        <Stack direction="row" gap="sm" align="center" justify="between" className="w-full" data-testid="row">
          <span>Start</span>
          <span>End</span>
        </Stack>
        <Stack justify="between" data-testid="column">
          <span>Top</span>
          <span>Bottom</span>
        </Stack>
      </>,
    )
    const row = getByTestId('row')
    expect(row).toHaveClass('flex', 'flex-row', 'gap-space-2', 'items-center', 'justify-between', 'w-full')
    expect(row).toHaveAttribute('data-slot', 'stack')
    const column = getByTestId('column')
    expect(column).toHaveClass('flex', 'flex-col', 'gap-space-3', 'items-stretch', 'justify-between')
  })

  it('forwards refs, native attributes and children without extra wrappers', () => {
    const ref = createRef<HTMLDivElement>()
    const { getByTestId } = render(
      <Stack ref={ref} data-testid="stack" aria-label="Actions" style={{ maxWidth: 320 }}>
        <span data-testid="first">One</span>
        <span data-testid="last">Two</span>
      </Stack>,
    )
    const node = getByTestId('stack')
    expect(ref.current).toBe(node)
    expect(node).toHaveAttribute('aria-label', 'Actions')
    expect(node.style.maxWidth).toBe('320px')
    expect(node.children).toHaveLength(2)
    expect(getByTestId('first')).toBeInTheDocument()
    expect(getByTestId('last')).toBeInTheDocument()
  })

  it('rejects justify values outside the approved variant', () => {
    // @ts-expect-error only between is supported
    const invalid = <Stack justify="center" />
    expect(invalid).toBeTruthy()
  })
})
