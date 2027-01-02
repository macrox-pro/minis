import { composeStories } from '@storybook/react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import * as spinnerStories from '../.storybook/spinner.stories'

const { StateFlow } = composeStories(spinnerStories)

describe('Spinner StateFlow story', () => {
  it('changes its content icon by state while keeping the slot, status, text, and focus', () => {
    const { container } = render(<StateFlow />)

    expect(screen.queryAllByRole('status')).toHaveLength(0)
    expect(container.querySelectorAll('[data-slot="spinner"]')).toHaveLength(3)
    expect(container.querySelectorAll('[aria-hidden="true"] [data-slot="spinner"]')).toHaveLength(3)

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status', { name: 'Loading' })).toBeVisible()
    expect(screen.getByText('Status: loading.')).toBeVisible()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Succeed' }))

    const loadingSpinner = screen.getByRole('status', { name: 'Loading' })
    const content = loadingSpinner.querySelector('[data-slot="spinner-content"]')
    const upload = content?.querySelector('svg')
    expect(content).toBeInTheDocument()
    expect(upload).toHaveClass('tabler-icon-upload')
    expect(upload).toHaveAttribute('aria-hidden', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Succeed' }))
    expect(screen.getAllByRole('status')).toHaveLength(1)
    const successSpinner = screen.getByRole('status', { name: 'Success' })
    const successIcon = successSpinner.querySelector('[data-slot="spinner-content"] svg')
    expect(successSpinner).toBe(loadingSpinner)
    expect(successSpinner).toBeVisible()
    expect(screen.getByText('Status: success.')).toBeVisible()
    expect(successSpinner.querySelector('[data-slot="spinner-content"]')).toBe(content)
    expect(successIcon).not.toBe(upload)
    expect(successIcon).toHaveClass('tabler-icon-check')
    expect(successIcon).toHaveAttribute('aria-hidden', 'true')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Retry' }))

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(screen.queryAllByRole('status')).toHaveLength(0)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Start' }))

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    const errorLoadingSpinner = screen.getByRole('status', { name: 'Loading' })
    const errorContent = errorLoadingSpinner.querySelector('[data-slot="spinner-content"]')
    const errorUpload = errorContent?.querySelector('svg')
    expect(errorUpload).toHaveClass('tabler-icon-upload')
    fireEvent.click(screen.getByRole('button', { name: 'Fail' }))
    expect(screen.getAllByRole('status')).toHaveLength(1)
    const errorSpinner = screen.getByRole('status', { name: 'Error' })
    const errorIcon = errorSpinner.querySelector('[data-slot="spinner-content"] svg')
    expect(errorSpinner).toBe(errorLoadingSpinner)
    expect(errorSpinner).toBeVisible()
    expect(screen.getByText('Status: error.')).toBeVisible()
    expect(errorSpinner.querySelector('[data-slot="spinner-content"]')).toBe(errorContent)
    expect(errorIcon).not.toBe(errorUpload)
    expect(errorIcon).toHaveClass('tabler-icon-x')
    expect(errorIcon).toHaveAttribute('aria-hidden', 'true')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Retry' }))

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(screen.queryAllByRole('status')).toHaveLength(0)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Start' }))
  })
})
