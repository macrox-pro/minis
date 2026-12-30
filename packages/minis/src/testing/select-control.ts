import { act, fireEvent, screen } from '@testing-library/react'
import { expect } from 'vitest'

/** Sends one cancellable Tab keydown; returns whether the keydown was not canceled. */
export function tabKey(target: Element, shiftKey = false): boolean {
  return fireEvent(target, new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true }))
}

/** Finds the mounted field popup wrapper for the current viewport branch. */
export function popupOf(slot: 'popover' | 'sheet'): HTMLElement {
  const node = document.querySelector<HTMLElement>(`[data-slot="${slot}"]`)
  expect(node, `${slot} should be open`).not.toBeNull()
  return node as HTMLElement
}

/** Waits for a mounted listbox and flushes pending Floating UI updates. */
export async function findListbox(): Promise<HTMLElement> {
  const listbox = await screen.findByRole('listbox')
  await act(async () => {})
  return listbox
}

/** Waits for a dialog popup wrapper of the expected viewport branch and flushes updates. */
export async function findPopup(slot: 'popover' | 'sheet'): Promise<HTMLElement> {
  await screen.findByRole('dialog')
  const popup = popupOf(slot)
  await act(async () => {})
  return popup
}

/** Waits for the popup search combobox and flushes pending Floating UI updates. */
export async function findSearchInput(): Promise<HTMLInputElement> {
  const input = (await screen.findByRole('combobox')) as HTMLInputElement
  await act(async () => {})
  return input
}
