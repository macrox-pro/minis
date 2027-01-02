import { composeStories } from '@storybook/react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import * as spinnerStories from '../.storybook/spinner.stories'

const { StateFlow } = composeStories(spinnerStories)

describe('Spinner StateFlow story', () => {
  it('keeps one status, centered content, visible outcome text, and primary focus through both outcomes and retry', () => {
    const { container } = render(<StateFlow />)

    expect(screen.queryAllByRole('status')).toHaveLength(0)
    expect(container.querySelectorAll('[data-slot="spinner"]')).toHaveLength(3)
    expect(container.querySelectorAll('[aria-hidden="true"] [data-slot="spinner"]')).toHaveLength(3)

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status', { name: 'Loading' })).toBeVisible()
    expect(screen.getByText('Status: loading.')).toBeVisible()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Succeed' }))

    const content = container.querySelector('[data-slot="spinner-content"]')
    const upload = container.querySelector('[data-slot="spinner-content"] svg')
    expect(content).toBeInTheDocument()
    expect(upload).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Succeed' }))
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status', { name: 'Success' })).toBeVisible()
    expect(screen.getByText('Status: success.')).toBeVisible()
    expect(container.querySelector('[data-slot="spinner-content"]')).toBe(content)
    expect(container.querySelector('[data-slot="spinner-content"] svg')).toBe(upload)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Retry' }))

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(screen.queryAllByRole('status')).toHaveLength(0)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Start' }))

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    fireEvent.click(screen.getByRole('button', { name: 'Fail' }))
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status', { name: 'Error' })).toBeVisible()
    expect(screen.getByText('Status: error.')).toBeVisible()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Retry' }))

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(screen.queryAllByRole('status')).toHaveLength(0)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Start' }))
  })
})
