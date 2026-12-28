import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { Button, DateInput, Field, Form, Text } from '@macrox-pro/minis'

type DateInputValues = {
  startDate: Date | null
}

const TODAY = new Date(2026, 11, 20)

export default function FormDateInput() {
  const { control, handleSubmit } = useForm<DateInputValues>({
    defaultValues: { startDate: new Date(2026, 11, 20) },
  })
  const [startDate, setStartDate] = useState<Date | null>(() => new Date(2026, 11, 20))

  return (
    <div className="flex max-w-sm flex-col gap-space-4">
      <Form onSubmit={handleSubmit(() => undefined)}>
        <Controller
          name="startDate"
          control={control}
          render={({ field }) => (
            <Field label="Start date" description="Type a date or open the calendar picker.">
              <DateInput
                name={field.name}
                ref={field.ref}
                value={field.value}
                onValueChange={(date) => {
                  field.onChange(date)
                  setStartDate(date)
                }}
                onBlur={field.onBlur}
                locale="en-US"
                picker
                today={TODAY}
              />
            </Field>
          )}
        />
        <Button type="submit">Submit</Button>
      </Form>
      <Text>
        {startDate == null
          ? 'No date selected'
          : new Intl.DateTimeFormat('en-US', { dateStyle: 'full' }).format(startDate)}
      </Text>
    </div>
  )
}
