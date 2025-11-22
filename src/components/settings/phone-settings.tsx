"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { phoneSettingsSchema, type PhoneSettingsInput } from "@/lib/validations"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"

interface PhoneSettingsProps {
  settings: {
    businessPhone: string | null
    twilioAccountSid: string | null
    twilioAuthToken: string | null
    timezone: string
    automationEnabled: boolean
  }
  onUpdate: (settings: Partial<PhoneSettingsProps["settings"]>) => void
}

const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "America/Anchorage",
  "Pacific/Honolulu",
]

export function PhoneSettings({ settings, onUpdate }: PhoneSettingsProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PhoneSettingsInput>({
    resolver: zodResolver(phoneSettingsSchema),
    defaultValues: {
      businessPhone: settings.businessPhone || "",
      twilioAccountSid: settings.twilioAccountSid || "",
      twilioAuthToken: settings.twilioAuthToken || "",
      timezone: settings.timezone,
      automationEnabled: settings.automationEnabled,
    },
  })

  const automationEnabled = watch("automationEnabled")

  const onSubmit = async (data: PhoneSettingsInput) => {
    setIsSaving(true)
    try {
      const response = await fetch("/api/settings/phone", {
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

  const testConnection = async () => {
    setIsTesting(true)
    setTestResult(null)
    try {
      const response = await fetch("/api/settings/test-twilio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          twilioAccountSid: watch("twilioAccountSid"),
          twilioAuthToken: watch("twilioAuthToken"),
        }),
      })
      const result = await response.json()
      setTestResult({
        success: response.ok,
        message: result.message || (response.ok ? "Connection successful!" : "Connection failed"),
      })
    } catch {
      setTestResult({ success: false, message: "Failed to test connection" })
    } finally {
      setIsTesting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="businessPhone">Your Business Phone Number</Label>
          <Input
            id="businessPhone"
            placeholder="+12345678901"
            {...register("businessPhone")}
            error={errors.businessPhone?.message}
          />
          <p className="text-xs text-gray-500">
            Format: +1234567890 (include country code)
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="twilioAccountSid">Twilio Account SID</Label>
          <Input
            id="twilioAccountSid"
            placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
            {...register("twilioAccountSid")}
            error={errors.twilioAccountSid?.message}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="twilioAuthToken">Twilio Auth Token</Label>
          <Input
            id="twilioAuthToken"
            type="password"
            placeholder="Your Twilio Auth Token"
            {...register("twilioAuthToken")}
            error={errors.twilioAuthToken?.message}
          />
        </div>

        {testResult && (
          <div
            className={`flex items-center gap-2 p-3 rounded-md ${
              testResult.success
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {testResult.success ? (
              <CheckCircle className="h-5 w-5" />
            ) : (
              <XCircle className="h-5 w-5" />
            )}
            {testResult.message}
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          onClick={testConnection}
          disabled={isTesting}
        >
          {isTesting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
          Test Connection
        </Button>

        <div className="space-y-2">
          <Label htmlFor="timezone">Time Zone</Label>
          <Select id="timezone" {...register("timezone")}>
            {TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz.replace("_", " ").replace("America/", "")}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex items-center justify-between py-4 border-t">
          <div>
            <Label>Enable Automation</Label>
            <p className="text-sm text-gray-500">
              Automatically respond to missed calls
            </p>
          </div>
          <Switch
            checked={automationEnabled}
            onCheckedChange={(checked) => setValue("automationEnabled", checked)}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSaving}>
          Save Changes
        </Button>
      </div>
    </form>
  )
}
