import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { Button, Field, Form, Text, TimeInput } from '@macrox-pro/minis'

type TimeInputValues = {
  startTime: string | null
}

export default function FormTimeInput() {
  const { control, handleSubmit } = useForm<TimeInputValues>({
    defaultValues: { startTime: '09:30' },
  })
  const [startTime, setStartTime] = useState<string | null>(() => '09:30')

  return (
    <div className="flex max-w-sm flex-col gap-space-4">
      <Form onSubmit={handleSubmit(() => undefined)}>
        <Controller
          name="startTime"
          control={control}
          render={({ field }) => (
            <Field label="Start time" description="Type 24-hour HH:mm or open the time picker.">
              <TimeInput
                name={field.name}
                ref={field.ref}
                value={field.value}
                onValueChange={(time) => {
                  field.onChange(time)
                  setStartTime(time)
                }}
                onBlur={field.onBlur}
                picker
                minuteStep={15}
              />
            </Field>
          )}
        />
        <Button type="submit">Submit</Button>
      </Form>
      <Text>{startTime == null ? 'No time selected' : `Selected ${startTime}`}</Text>
    </div>
  )
}
