import { Code, Surface, Table, Text } from '@macrox-pro/minis'

import { content } from '../content'
import propsJson from '../generated/props.json'
import { RichText } from './rich-text'
import { SectionHeading } from './section-heading'

type DocProp = {
  name: string
  type: string
  required: boolean
  description: string
  defaultValue?: string
  kind: 'prop' | 'variant'
}

type PropsDoc = {
  component: string
  propsType: string
  inherits: string
  sourceFile: string
  props: DocProp[]
}

const propsData = propsJson as unknown as Record<string, PropsDoc>

export function PropsReference({ component }: { component: string }) {
  const doc = propsData[component]
  if (!doc) return null

  return (
    <section className="flex flex-col gap-space-4">
      <SectionHeading id="props" label={content.ui.propsTitle}>
        {content.ui.propsTitle}
      </SectionHeading>
      <Text className="text-muted-foreground">
        TypeScript type: <Code className="font-mono">{doc.propsType}</Code>
      </Text>
      {doc.inherits ? (
        <Text className="text-muted-foreground">
          {content.ui.propsInherited}: <Code className="font-mono">{doc.inherits}</Code>
        </Text>
      ) : null}
      {doc.props.length ? (
        <Surface
          className="w-full overflow-x-auto focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          role="region"
          tabIndex={0}
          aria-label={`${component} ${content.ui.propsTitle}`}
        >
          <Table>
            <thead>
              <tr>
                <th scope="col">{content.ui.propsName}</th>
                <th scope="col">{content.ui.propsType}</th>
                <th scope="col">{content.ui.propsDefault}</th>
                <th scope="col">{content.ui.propsDescription}</th>
              </tr>
            </thead>
            <tbody>
              {doc.props.map((prop) => (
                <tr key={prop.name}>
                  <th scope="row" className="align-top">
                    <Code className="font-mono">{prop.name}</Code>
                    {prop.required ? (
                      <Text className="block text-size-caption-2 leading-caption-2 text-muted-foreground">
                        {content.ui.propRequired}
                      </Text>
                    ) : null}
                  </th>
                  <td className="align-top">
                    <Code className="font-mono text-size-caption-1 leading-caption-1">{prop.type}</Code>
                  </td>
                  <td className="align-top">
                    {prop.defaultValue != null ? (
                      <Code className="font-mono text-size-caption-1 leading-caption-1">{prop.defaultValue}</Code>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="align-top">{prop.description ? <RichText text={prop.description} /> : '-'}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Surface>
      ) : (
        <Text className="text-muted-foreground">{content.ui.propsEmpty}</Text>
      )}
    </section>
  )
}

export function getPropsDoc(component: string): PropsDoc | undefined {
  return propsData[component]
}
