import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MinisProvider } from '@macrox-pro/minis'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { content } from '../content'
import { DOCS_TIMING } from '../timing'
import { CodeBlock } from './code-block'

const source = "import { Button } from '@macrox-pro/minis'\n\n<Button>Continue</Button>"

function renderCodeBlock(scheme: 'light' | 'dark' = 'light', copyFeedbackDuration?: number) {
  const ui = (colorScheme: 'light' | 'dark') => (
    <MinisProvider colorScheme={colorScheme}>
      <CodeBlock code={source} title="Quick example" language="tsx" copyFeedbackDuration={copyFeedbackDuration} />
    </MinisProvider>
  )
  const result = render(ui(scheme))
  return { ...result, rerenderScheme: (next: 'light' | 'dark') => result.rerender(ui(next)) }
}

let writeText: ReturnType<typeof vi.fn>

beforeEach(() => {
  writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(window.navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('CodeBlock', () => {
  it('highlights code with react-shiki, exposes labels and copies the source', async () => {
    renderCodeBlock('light')

    const region = screen.getByRole('region', { name: `Quick example: ${content.ui.codeLabel}` })
    expect(region).toBeInTheDocument()
    expect(screen.getByText('Quick example')).toBeInTheDocument()
    expect(screen.getByText('tsx')).toBeInTheDocument()

    const pre = await waitFor(() => {
      const node = region.querySelector('pre.shiki')
      expect(node).not.toBeNull()
      return node as HTMLPreElement
    })
    expect(pre).toHaveClass('github-light')
    expect(pre.querySelector('code')?.textContent).toBe(source)
    const token = pre.querySelector('code span[style]')
    expect(token?.getAttribute('style')).toMatch(/color:/)
    expect(pre).toHaveAttribute('tabindex', '0')

    const copy = screen.getByRole('button', { name: content.ui.copyLabel })
    expect(copy).toHaveTextContent(content.ui.copy)
    fireEvent.click(copy)
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(source))
    await waitFor(() => expect(copy).toHaveTextContent(content.ui.copied))
    expect(copy).toHaveAttribute('aria-label', content.ui.copyLabel)
    expect(copy.querySelector('[aria-live="polite"]')).toHaveTextContent(content.ui.copied)
  })

  it('resets the copied state after the copy confirmation window', async () => {
    vi.useFakeTimers()
    renderCodeBlock('light')
    const copy = screen.getByRole('button', { name: content.ui.copyLabel })
    await act(async () => {
      fireEvent.click(copy)
      await Promise.resolve()
    })
    expect(copy).toHaveTextContent(content.ui.copied)
    act(() => {
      vi.advanceTimersByTime(DOCS_TIMING.copyFeedback)
    })
    expect(copy).toHaveTextContent(content.ui.copy)
  })

  it('allows the caller to override the copy confirmation duration', async () => {
    vi.useFakeTimers()
    renderCodeBlock('light', 350)
    const copy = screen.getByRole('button', { name: content.ui.copyLabel })
    await act(async () => {
      fireEvent.click(copy)
      await Promise.resolve()
    })
    expect(copy).toHaveTextContent(content.ui.copied)
    act(() => vi.advanceTimersByTime(350))
    expect(copy).toHaveTextContent(content.ui.copy)
  })

  it('switches the highlight theme with the MinisProvider color scheme', async () => {
    const { rerenderScheme } = renderCodeBlock('light')

    const lightPre = await waitFor(() => {
      const node = document.querySelector('pre.shiki')
      expect(node).not.toBeNull()
      return node as HTMLPreElement
    })
    expect(lightPre).toHaveClass('github-light')
    const lightTokenStyle = lightPre.querySelector('code span[style]')?.getAttribute('style')

    rerenderScheme('dark')

    const darkPre = await waitFor(() => {
      const node = document.querySelector('pre.shiki')
      expect(node).toHaveClass('github-dark')
      return node as HTMLPreElement
    })
    expect(darkPre).not.toHaveClass('github-light')
    const darkTokenStyle = darkPre.querySelector('code span[style]')?.getAttribute('style')
    expect(darkTokenStyle).toMatch(/color:/)
    expect(darkTokenStyle).not.toBe(lightTokenStyle)
  })
})
