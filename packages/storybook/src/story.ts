import type { CSSProperties } from 'react'

export const sizeControl = { control: 'inline-radio', options: ['sm', 'md', 'lg'] } as const
export const weightControl = { control: 'inline-radio', options: ['1', '2', '3'] } as const

/** Story-level description rendered under the story title on the Docs page. */
export const desc = (story: string, code?: string) => ({
  docs: {
    description: { story },
    ...(code != null ? { source: { code, language: 'tsx' } } : {}),
  },
})

/** Clears the preview Telegram mock's device insets for framed stories that preview a viewport surface. */
export const previewSafeAreaStyle = {
  '--minis-safe-top': '0px',
  '--minis-safe-right': '0px',
  '--minis-safe-bottom': '0px',
  '--minis-safe-left': '0px',
} as CSSProperties

/** The twelve Floating UI placements. The exported `Placement` type is a template-literal union that docgen cannot expand, so the list is spelled out here. */
const placements = [
  'top',
  'top-start',
  'top-end',
  'right',
  'right-start',
  'right-end',
  'bottom',
  'bottom-start',
  'bottom-end',
  'left',
  'left-start',
  'left-end',
] as const

export const placementControl = {
  control: 'select' as const,
  options: placements,
  table: { type: { summary: placements.map((value) => `'${value}'`).join(' | ') } },
}
