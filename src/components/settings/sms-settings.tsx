"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { smsSettingsSchema, type SmsSettingsInput } from "@/lib/validations"
import { Card } from "@/components/ui/card"

interface SmsSettingsProps {
  settings: {
    smsTemplate: string | null
    afterHoursTemplate: string | null
    calendarLink: string | null
  }
  onUpdate: (settings: Partial<SmsSettingsProps["settings"]>) => void
}

const TEMPLATE_VARIABLES = [
  { variable: "{caller_name}", description: "Caller's name (if available)" },
  { variable: "{business_name}", description: "Your business name" },
  { variable: "{callback_link}", description: "Your calendar booking link" },
]

export function SmsSettings({ settings, onUpdate }: SmsSettingsProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [includeCalendar, setIncludeCalendar] = useState(!!settings.calendarLink)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SmsSettingsInput>({
    resolver: zodResolver(smsSettingsSchema),
    defaultValues: {
      smsTemplate: settings.smsTemplate || "",
      afterHoursTemplate: settings.afterHoursTemplate || "",
      calendarLink: settings.calendarLink || "",
    },
  })

  const smsTemplate = watch("smsTemplate")
  const afterHoursTemplate = watch("afterHoursTemplate")

  const calculateSmsCount = (text: string) => {
    const length = text.length
    if (length === 0) return { count: 0, segments: 0 }
    const segments = Math.ceil(length / 160)
    return { count: length, segments }
  }

  const smsInfo = calculateSmsCount(smsTemplate)
  const afterHoursInfo = calculateSmsCount(afterHoursTemplate || "")

  const previewMessage = (template: string) => {
    return template
      .replace("{caller_name}", "John")
      .replace("{business_name}", "Your Realty")
      .replace("{callback_link}", "calendly.com/your-link")
  }

  const onSubmit = async (data: SmsSettingsInput) => {
    setIsSaving(true)
    try {
      const response = await fetch("/api/settings/sms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        onUpdate(data)
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        <div>
          <Label className="text-sm font-medium">Available Variables</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {TEMPLATE_VARIABLES.map((v) => (
              <code
                key={v.variable}
                className="px-2 py-1 bg-gray-100 rounded text-sm"
                title={v.description}
              >
                {v.variable}
              </code>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="smsTemplate">Default SMS Template</Label>
          <Textarea
            id="smsTemplate"
            rows={4}
            placeholder="Hi! I missed your call..."
            {...register("smsTemplate")}
            error={errors.smsTemplate?.message}
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>
              {smsInfo.count} characters = {smsInfo.segments} SMS segment(s)
            </span>
            <span>Est. cost: ${(smsInfo.segments * 0.0075).toFixed(4)}</span>
          </div>
        </div>

        {smsTemplate && (
          <Card className="p-4 bg-gray-50">
            <Label className="text-xs text-gray-500">Preview</Label>
            <p className="mt-1 text-sm">{previewMessage(smsTemplate)}</p>
          </Card>
        )}

        <div className="space-y-2">
          <Label htmlFor="afterHoursTemplate">After-Hours Message Template</Label>
          <Textarea
            id="afterHoursTemplate"
            rows={4}
            placeholder="Thanks for calling! We're currently closed..."
            {...register("afterHoursTemplate")}
            error={errors.afterHoursTemplate?.message}
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>
              {afterHoursInfo.count} characters = {afterHoursInfo.segments} SMS segment(s)
            </span>
            <span>Est. cost: ${(afterHoursInfo.segments * 0.0075).toFixed(4)}</span>
          </div>
        </div>

        {afterHoursTemplate && (
          <Card className="p-4 bg-gray-50">
            <Label className="text-xs text-gray-500">After-Hours Preview</Label>
            <p className="mt-1 text-sm">{previewMessage(afterHoursTemplate)}</p>
          </Card>
        )}

        <div className="flex items-center justify-between py-4 border-t">
          <div>
            <Label>Include Calendar Booking Link</Label>
            <p className="text-sm text-gray-500">
              Add your scheduling link to messages
            </p>
          </div>
          <Switch
            checked={includeCalendar}
            onCheckedChange={setIncludeCalendar}
          />
        </div>

        {includeCalendar && (
          <div className="space-y-2">
            <Label htmlFor="calendarLink">Calendar Booking URL</Label>
            <Input
              id="calendarLink"
              placeholder="https://calendly.com/your-link"
              {...register("calendarLink")}
              error={errors.calendarLink?.message}
            />
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSaving}>
          Save Changes
        </Button>
      </div>
    </form>
  )
}
