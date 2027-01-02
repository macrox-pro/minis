import { fireEvent, render } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { IconButton, iconButtonVariants } from './icon-button'
import type { IconButtonProps } from './icon-button'

type CustomRootProps = ComponentProps<'a'> & { to: string }

function CustomRoot({ to, children, ...props }: CustomRootProps) {
  return (
    <a href={to} data-testid="custom-root" {...props}>
      {children}
    </a>
  )
}

function compileTimeIconButtonRejections() {
  return [
    // @ts-expect-error anchor-only target is rejected on the default button root
    <IconButton key="target" target="_blank" aria-label="Rejected" />,
    // @ts-expect-error the href branch requires an anchor ref
    <IconButton key="ref" href="/settings" ref={createRef<HTMLButtonElement>()} aria-label="Rejected" />,
    // @ts-expect-error Component="button" conflicts with href
    <IconButton key="conflict" Component="button" href="/ignored" aria-label="Rejected" />,
  ]
}

describe('IconButton', () => {
  it('renders a native button with cursor-pointer, default type, button events and ref forwarding', () => {
    const ref = createRef<HTMLButtonElement>()
    const targets: HTMLButtonElement[] = []
    const props: IconButtonProps = {
      'aria-label': 'Favorite',
      ref,
      className: 'caller-class',
    }
    const { getByRole } = render(
      <IconButton
        {...props}
        onClick={(event) => {
          const current: HTMLButtonElement = event.currentTarget
          targets.push(current)
        }}
      >
        <span aria-hidden="true">★</span>
      </IconButton>,
    )
    const button = getByRole('button', { name: 'Favorite' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('data-slot', 'icon-button')
    expect(button).toHaveClass('cursor-pointer', 'caller-class')
    expect(button).not.toHaveAttribute('target')
    expect(ref.current).toBe(button)
    fireEvent.click(button)
    expect(targets).toEqual([button])
    expect(iconButtonVariants({ size: 'lg' })).toContain('cursor-pointer')
    expect(iconButtonVariants()).toContain('rounded-control')
    expect(iconButtonVariants()).toContain('bg-secondary')
  })

  it.each([
    { size: 'sm' as const, iconSize: 'size-icon-sm' },
    { size: 'md' as const, iconSize: 'size-icon-md' },
    { size: 'lg' as const, iconSize: 'size-icon-lg' },
  ])('supports both shapes and fills at $size size', ({ size, iconSize }) => {
    for (const shape of ['square', 'circle'] as const) {
      for (const variant of ['secondary', 'ghost'] as const) {
        const { container, unmount } = render(
          <IconButton size={size} shape={shape} variant={variant} aria-label={`${shape} ${variant}`}>
            <span aria-hidden="true">★</span>
          </IconButton>,
        )
        const button = container.querySelector('[data-slot="icon-button"]')

        expect(button).toHaveClass(
          size === 'sm' ? 'size-control-sm' : size === 'md' ? 'size-control-md' : 'size-control-lg',
        )
        expect(button).toHaveClass(shape === 'circle' ? 'rounded-full' : 'rounded-control')
        expect(button).toHaveClass(variant === 'ghost' ? 'bg-transparent' : 'bg-secondary')
        expect(button).toHaveClass('focus-visible:ring-2', 'active:brightness-pressed', 'disabled:opacity-disabled')
        expect(button?.querySelector('span')).toBeInTheDocument()
        expect(iconButtonVariants({ size, shape, variant })).toContain(iconSize)
        unmount()
      }
    }
  })

  it('renders an anchor for href with anchor props, target, ref and typed click events', () => {
    const ref = createRef<HTMLAnchorElement>()
    const hrefs: string[] = []
    const { getByRole } = render(
      <IconButton
        href="https://example.com/docs"
        target="_blank"
        rel="noreferrer"
        aria-label="Open docs"
        ref={ref}
        onClick={(event) => {
          event.preventDefault()
          const current: HTMLAnchorElement = event.currentTarget
          hrefs.push(current.href)
        }}
      >
        <span aria-hidden="true">↗</span>
      </IconButton>,
    )
    const link = getByRole('link', { name: 'Open docs' })
    expect(link).toHaveAttribute('href', 'https://example.com/docs')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noreferrer')
    expect(link).not.toHaveAttribute('type')
    expect(link).not.toHaveAttribute('disabled')
    expect(ref.current).toBe(link)
    fireEvent.click(link)
    expect(hrefs).toEqual(['https://example.com/docs'])
  })

  it('supports an explicit anchor Component with anchor attributes', () => {
    const ref = createRef<HTMLAnchorElement>()
    const { getByRole } = render(
      <IconButton Component="a" href="/settings" target="_self" aria-label="Settings" ref={ref}>
        <span aria-hidden="true">⚙</span>
      </IconButton>,
    )
    const link = getByRole('link', { name: 'Settings' })
    expect(link).toHaveAttribute('href', '/settings')
    expect(link).toHaveAttribute('target', '_self')
    expect(ref.current).toBe(link)
  })

  it('infers custom Component props, ref and click events', () => {
    const ref = createRef<HTMLAnchorElement>()
    const targets: HTMLAnchorElement[] = []
    const { getByTestId } = render(
      <IconButton
        Component={CustomRoot}
        to="/custom"
        aria-label="Custom"
        ref={ref}
        onClick={(event) => {
          event.preventDefault()
          const current: HTMLAnchorElement = event.currentTarget
          targets.push(current)
        }}
      >
        <span aria-hidden="true">★</span>
      </IconButton>,
    )
    const root = getByTestId('custom-root')
    expect(root).toHaveAttribute('href', '/custom')
    expect(root).toHaveAttribute('aria-label', 'Custom')
    expect(root).toHaveAttribute('data-slot', 'icon-button')
    expect(root).not.toHaveAttribute('type')
    expect(root).not.toHaveAttribute('disabled')
    expect(ref.current).toBe(root)
    fireEvent.click(root)
    expect(targets).toEqual([root])
  })

  it('guards disabled anchor activation and still prevents disabled button activation', () => {
    const linkClick = vi.fn()
    const linkView = render(
      <IconButton href="/settings" disabled aria-label="Settings" onClick={linkClick}>
        <span aria-hidden="true">⚙</span>
      </IconButton>,
    )
    const link = linkView.getByRole('link', { name: 'Settings' })
    expect(link).toHaveAttribute('aria-disabled', 'true')
    expect(link).not.toHaveAttribute('disabled')
    expect(fireEvent.click(link)).toBe(false)
    expect(linkClick).not.toHaveBeenCalled()
    linkView.unmount()

    const componentClick = vi.fn()
    const componentView = render(
      <IconButton Component="a" href="/settings" disabled aria-label="Settings link" onClick={componentClick}>
        <span aria-hidden="true">⚙</span>
      </IconButton>,
    )
    const componentLink = componentView.getByRole('link', { name: 'Settings link' })
    expect(componentLink).toHaveAttribute('aria-disabled', 'true')
    expect(fireEvent.click(componentLink)).toBe(false)
    expect(componentClick).not.toHaveBeenCalled()
    componentView.unmount()

    const buttonClick = vi.fn()
    const buttonView = render(
      <IconButton disabled aria-label="Settings button" onClick={buttonClick}>
        <span aria-hidden="true">⚙</span>
      </IconButton>,
    )
    const button = buttonView.getByRole('button', { name: 'Settings button' })
    expect(button).toBeDisabled()
    fireEvent.click(button)
    expect(buttonClick).not.toHaveBeenCalled()
  })

  it('rejects mismatched root props at compile time', () => {
    expect(compileTimeIconButtonRejections()).toHaveLength(3)
  })
})
