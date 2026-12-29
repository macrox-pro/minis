import { Table, Text, Title } from '@macrox-pro/minis'

import { content } from '../content'
import propsJson from '../generated/props.json'
import { RichText } from './rich-text'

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
    <section id="props" className="flex flex-col gap-space-3">
      <Title level="2">{content.ui.propsTitle}</Title>
      <Text className="text-muted-foreground">
        TypeScript type:{' '}
        <code className="rounded-control bg-secondary px-space-1 py-0.5 font-mono">{doc.propsType}</code>
      </Text>
      {doc.inherits ? (
        <Text className="text-muted-foreground">
          {content.ui.propsInherited}:{' '}
          <code className="rounded-control bg-secondary px-space-1 py-0.5 font-mono">{doc.inherits}</code>
        </Text>
      ) : null}
      {doc.props.length ? (
        <div className="w-full overflow-x-auto">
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
                    <code className="font-mono">{prop.name}</code>
                    {prop.required ? (
                      <span className="block text-size-caption-2 leading-caption-2 font-weight-3 text-muted-foreground">
                        {content.ui.propRequired}
                      </span>
                    ) : null}
                  </th>
                  <td className="align-top">
                    <code className="font-mono text-size-caption-1 leading-caption-1">{prop.type}</code>
                  </td>
                  <td className="align-top">
                    {prop.defaultValue != null ? (
                      <code className="font-mono text-size-caption-1 leading-caption-1">{prop.defaultValue}</code>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="align-top">{prop.description ? <RichText text={prop.description} /> : '-'}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ) : (
        <Text className="text-muted-foreground">{content.ui.propsEmpty}</Text>
      )}
    </section>
  )
}

export function getPropsDoc(component: string): PropsDoc | undefined {
  return propsData[component]
}
