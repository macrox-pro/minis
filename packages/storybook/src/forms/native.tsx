import { Button, Checkbox, Field, Form, Input, Radio, NativeSelect, Slider, Switch, Textarea } from '@macrox-pro/minis'

export default function NativeForm() {
  return (
    <Form className="max-w-md" onSubmit={(event) => event.preventDefault()}>
      <Field label="Email">
        <Input name="email" type="email" placeholder="you@example.com" />
      </Field>
      <Field label="Notes">
        <Textarea name="notes" placeholder="Please include a gift receipt." />
      </Field>
      <Field orientation="horizontal" label="Subscribe">
        <Checkbox name="subscribe" />
      </Field>
      <Field orientation="horizontal" label="Free">
        <Radio name="plan" value="free" defaultChecked />
      </Field>
      <Field orientation="horizontal" label="Pro">
        <Radio name="plan" value="pro" />
      </Field>
      <Field label="City">
        <NativeSelect name="city" defaultValue="msk">
          <option value="msk">Moscow</option>
          <option value="spb">Petersburg</option>
        </NativeSelect>
      </Field>
      <Field label="Volume">
        <Slider name="volume" defaultValue={40} min={0} max={100} />
      </Field>
      <Field orientation="horizontal" label="Alerts">
        <Switch name="alerts" />
      </Field>
      <Button type="submit">Submit</Button>
    </Form>
  )
}
