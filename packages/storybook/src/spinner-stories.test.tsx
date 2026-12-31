import { composeStories } from '@storybook/react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import * as spinnerStories from '../.storybook/spinner.stories'

const { CenterContent } = composeStories(spinnerStories)

describe('Spinner CenterContent story', () => {
  it('keeps decorative samples out of the status tree and announces one active state', () => {
    const { container } = render(<CenterContent />)

    expect(screen.queryAllByRole('status')).toHaveLength(0)
    expect(container.querySelectorAll('[role="status"][aria-hidden="true"]')).toHaveLength(3)

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status', { name: 'Loading' })).toBeVisible()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Succeed' }))

    fireEvent.click(screen.getByRole('button', { name: 'Succeed' }))
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status', { name: 'Success' })).toBeVisible()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Retry' }))

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(screen.queryAllByRole('status')).toHaveLength(0)

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    fireEvent.click(screen.getByRole('button', { name: 'Fail' }))
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status', { name: 'Error' })).toBeVisible()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Retry' }))

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(screen.queryAllByRole('status')).toHaveLength(0)
  })
})
