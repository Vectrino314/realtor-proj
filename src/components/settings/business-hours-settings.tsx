"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

interface BusinessHour {
  id: string
  dayOfWeek: number
  startTime: string | null
  endTime: string | null
  isClosed: boolean
}

interface BusinessHoursSettingsProps {
  businessHours: BusinessHour[]
  onUpdate: (hours: BusinessHour[]) => void
}

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

export function BusinessHoursSettings({
  businessHours,
  onUpdate,
}: BusinessHoursSettingsProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [hours, setHours] = useState<BusinessHour[]>(businessHours)
  const [sameHoursEveryDay, setSameHoursEveryDay] = useState(false)

  const updateHour = (dayOfWeek: number, field: keyof BusinessHour, value: string | boolean) => {
    setHours((prev) =>
      prev.map((h) =>
        h.dayOfWeek === dayOfWeek ? { ...h, [field]: value } : h
      )
    )
  }

  const applyToAllDays = () => {
    const mondayHours = hours.find((h) => h.dayOfWeek === 1)
    if (mondayHours) {
      setHours((prev) =>
        prev.map((h) => ({
          ...h,
          startTime: mondayHours.startTime,
          endTime: mondayHours.endTime,
          isClosed: h.dayOfWeek === 0 || h.dayOfWeek === 6 ? h.isClosed : mondayHours.isClosed,
        }))
      )
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch("/api/settings/hours", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessHours: hours }),
      })

      if (response.ok) {
        onUpdate(hours)
      }
    } finally {
      setIsSaving(false)
    }
  }

  const getHourForDay = (dayOfWeek: number) => {
    return hours.find((h) => h.dayOfWeek === dayOfWeek) || {
      id: "",
      dayOfWeek,
      startTime: "09:00",
      endTime: "17:00",
      isClosed: false,
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="sameHours"
            checked={sameHoursEveryDay}
            onChange={(e) => setSameHoursEveryDay(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <Label htmlFor="sameHours" className="text-sm font-normal">
            Same hours every day
          </Label>
        </div>
        {sameHoursEveryDay && (
          <Button type="button" variant="outline" size="sm" onClick={applyToAllDays}>
            Apply Monday&apos;s hours to all weekdays
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {DAYS.map((day, index) => {
          const hour = getHourForDay(index)
          return (
            <div
              key={day}
              className="flex items-center gap-4 py-3 border-b last:border-0"
            >
              <div className="w-28">
                <span className="text-sm font-medium">{day}</span>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  checked={!hour.isClosed}
                  onCheckedChange={(checked) =>
                    updateHour(index, "isClosed", !checked)
                  }
                />
                <span className="text-sm text-gray-500">
                  {hour.isClosed ? "Closed" : "Open"}
                </span>
              </div>

              {!hour.isClosed && (
                <div className="flex items-center gap-2 ml-auto">
                  <Input
                    type="time"
                    value={hour.startTime || "09:00"}
                    onChange={(e) =>
                      updateHour(index, "startTime", e.target.value)
                    }
                    className="w-32"
                  />
                  <span className="text-gray-500">to</span>
                  <Input
                    type="time"
                    value={hour.endTime || "17:00"}
                    onChange={(e) =>
                      updateHour(index, "endTime", e.target.value)
                    }
                    className="w-32"
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} isLoading={isSaving}>
          Save Changes
        </Button>
      </div>
    </div>
  )
}
