import { useForm } from 'react-hook-form'

import { Button, Field, Form, Input, Radio } from '@macrox-pro/minis'

type ValidationValues = {
  email: string
  plan?: 'free' | 'pro'
}

export default function FormValidation() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ValidationValues>()

  return (
    <Form className="max-w-md" onSubmit={handleSubmit(() => undefined)} noValidate>
      <Field label="Email" error={errors.email?.message}>
        <Input
          type="email"
          placeholder="you@example.com"
          aria-invalid={errors.email ? true : undefined}
          {...register('email', { required: 'Enter your email.' })}
        />
      </Field>
      <Field orientation="horizontal" label="Free plan" error={errors.plan?.message}>
        <Radio value="free" {...register('plan', { required: 'Pick a plan.' })} />
      </Field>
      <Field orientation="horizontal" label="Pro plan">
        <Radio value="pro" {...register('plan')} />
      </Field>
      <Button type="submit">Submit</Button>
    </Form>
  )
}
