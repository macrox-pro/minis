import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { Button, Field, Form, Text, TimePicker } from '@macrox-pro/minis'

type TimePickerValues = {
  startTime: string | null
}

export default function FormTimePicker() {
  const { control, handleSubmit } = useForm<TimePickerValues>({
    defaultValues: { startTime: '09:30' },
  })
  const [startTime, setStartTime] = useState<string | null>(() => '09:30')

  return (
    <div className="flex max-w-xs flex-col gap-space-4">
      <Form onSubmit={handleSubmit(() => undefined)}>
        <Controller
          name="startTime"
          control={control}
          render={({ field }) => (
            <Field label="Start time" description="Scroll or use the keyboard; every change commits immediately.">
              <TimePicker
                value={field.value}
                onValueChange={(time) => {
                  field.onChange(time)
                  setStartTime(time)
                }}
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
