import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Button } from './button'
import { ButtonGroup } from './button-group'
import { Cell } from './cell'
import { fieldBase } from './control'
import { Field } from './field'
import { Input } from './input'
import { List } from './list'
import { Card } from './card'
import { Prose } from './prose'
import { ProseList } from './prose-list'
import { Section } from './section'
import { NativeSelect } from './native-select'
import { Select } from './select'
import { Stack } from './stack'
import { Textarea } from './textarea'
import { Timeline } from './timeline'

describe('Public composition', () => {
  it('renders the shared field base on Input, NativeSelect, Select, and Textarea', () => {
    const { container } = render(
      <>
        <Input aria-label="Email" />
        <NativeSelect aria-label="City" />
        <Select aria-label="City" options={[]} />
        <Textarea aria-label="Notes" />
      </>,
    )
    const classes = [
      ...container.querySelectorAll(
        '[data-slot="input"], [data-slot="native-select"], [data-slot="select"], [data-slot="textarea"]',
      ),
    ].map((el) => el.className.split(' '))

    expect(classes).toHaveLength(4)
    for (const base of fieldBase.split(' ')) {
      for (const parts of classes) {
        expect(parts).toContain(base)
      }
    }
  })

  it('lets the caller place Cell inside List without List rendering Cell', () => {
    const { container } = render(
      <List>
        <li>
          <Cell>Inbox</Cell>
        </li>
      </List>,
    )

    const list = container.querySelector('[data-slot="list"]')
    expect(list?.querySelector('[data-slot="cell"]')).toHaveTextContent('Inbox')
    expect(list?.querySelectorAll('[data-slot="cell"]')).toHaveLength(1)
  })

  it('lets the caller place List inside Section without Section subclassing List', () => {
    const { container } = render(
      <Section>
        <List>
          <li>Inbox</li>
        </List>
      </Section>,
    )

    const section = container.querySelector('[data-slot="section"]')
    expect(section?.tagName).toBe('SECTION')
    expect(section?.querySelector('[data-slot="list"]')).not.toBeNull()
  })

  it('lets the caller place Input inside Field without Field replacing Input', () => {
    const { container } = render(
      <Field>
        <Input aria-label="Email" />
      </Field>,
    )

    const field = container.querySelector('[data-slot="field"]')
    expect(field?.querySelector('[data-slot="input"]')).not.toBeNull()
  })

  it('lets the caller place Button inside ButtonGroup without ButtonGroup wrapping Button', () => {
    const { container } = render(
      <ButtonGroup>
        <Button>Save</Button>
      </ButtonGroup>,
    )

    const group = container.querySelector('[data-slot="button-group"]')
    expect(group?.querySelector('[data-slot="button"]')).toHaveTextContent('Save')
  })

  it('lets the caller place ProseList inside Prose without reusing Collections List', () => {
    const { container } = render(
      <Prose>
        <ProseList>
          <li>Item</li>
        </ProseList>
      </Prose>,
    )

    expect(container.querySelector('[data-slot="prose-list"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="list"]')).toBeNull()
  })

  it('lets the caller place Card slots and Stack children without new public names', () => {
    const { container } = render(
      <Stack>
        <Card header="Title" body="Body" />
        <Timeline>
          <li>Event</li>
        </Timeline>
      </Stack>,
    )

    expect(container.querySelector('[data-slot="card-header"]')).toHaveTextContent('Title')
    expect(container.querySelector('[data-slot="card"] [data-slot="surface"]')).not.toBeNull()
    expect(container.querySelector('[data-slot="timeline"] li')).toHaveTextContent('Event')
  })
  it('ships native checkbox and radio marks and a visible switch focus outline in forced colors', () => {
    const css = readFileSync(resolve(import.meta.dirname, '../../styles/accessibility.css'), 'utf8')
    const entry = readFileSync(resolve(import.meta.dirname, '../../styles/minis.css'), 'utf8')
    expect(entry).toContain('./accessibility.css')
    expect(css).toContain('@media (forced-colors: active)')
    expect(css).toMatch(/checkbox[\s\S]*radio[\s\S]*appearance: auto/)
    expect(css).toMatch(/switch'\]:focus-visible[\s\S]*outline: 2px solid Highlight/)
  })
})
