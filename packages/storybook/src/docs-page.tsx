import { Controls, Description, Primary, Stories, Subtitle, Title } from '@storybook/addon-docs/blocks'

export default function DocsPage() {
  return (
    <>
      <Title />
      <Subtitle />
      <Description of="meta" />
      <Description of="story" />
      <Primary />
      <div className="max-w-full overflow-x-auto">
        <Controls />
      </div>
      <Stories includePrimary={false} />
    </>
  )
}
