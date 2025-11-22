"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"

interface SpamSettingsType {
  id: string
  sensitivity: string
  blockRobocallers: boolean
  blockVoip: boolean
  blockInternational: boolean
  blockLandline: boolean
  requireMobile: boolean
  whitelist: string[]
  blacklist: string[]
}

interface SpamSettingsProps {
  spamSettings: SpamSettingsType
  onUpdate: (settings: SpamSettingsType) => void
}

const SENSITIVITY_LEVELS = ["low", "medium", "high"]

export function SpamSettings({ spamSettings, onUpdate }: SpamSettingsProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    sensitivity: spamSettings.sensitivity,
    blockRobocallers: spamSettings.blockRobocallers,
    blockVoip: spamSettings.blockVoip,
    blockInternational: spamSettings.blockInternational,
    blockLandline: spamSettings.blockLandline,
    requireMobile: spamSettings.requireMobile,
    whitelist: spamSettings.whitelist.join(", "),
    blacklist: spamSettings.blacklist.join(", "),
  })

  const updateField = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const getSensitivityIndex = () => {
    return SENSITIVITY_LEVELS.indexOf(formData.sensitivity)
  }

  const setSensitivityFromIndex = (index: number) => {
    updateField("sensitivity", SENSITIVITY_LEVELS[index])
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const payload = {
        ...formData,
        whitelist: formData.whitelist
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        blacklist: formData.blacklist
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      }

      const response = await fetch("/api/settings/spam", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        onUpdate({
          ...spamSettings,
          ...payload,
        })
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-4">
          <Label>Spam Sensitivity</Label>
          <div className="space-y-2">
            <Slider
              value={getSensitivityIndex()}
              min={0}
              max={2}
              step={1}
              onChange={setSensitivityFromIndex}
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Low</span>
              <span>Medium</span>
              <span>High</span>
            </div>
          </div>
          <p className="text-sm text-gray-500">
            {formData.sensitivity === "low" &&
              "Only block obvious spam calls (recommended for most users)"}
            {formData.sensitivity === "medium" &&
              "Block suspected spam and robocalls"}
            {formData.sensitivity === "high" &&
              "Aggressive filtering - may block some legitimate calls"}
          </p>
        </div>

        <div className="space-y-4 pt-4 border-t">
          <Label>Blocking Rules</Label>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Block known robocallers</p>
              <p className="text-xs text-gray-500">
                Block numbers identified as robocallers by Nomorobo
              </p>
            </div>
            <Switch
              checked={formData.blockRobocallers}
              onCheckedChange={(checked) =>
                updateField("blockRobocallers", checked)
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Block VoIP numbers</p>
              <p className="text-xs text-gray-500">
                Block calls from internet-based phone services
              </p>
            </div>
            <Switch
              checked={formData.blockVoip}
              onCheckedChange={(checked) => updateField("blockVoip", checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Block international calls</p>
              <p className="text-xs text-gray-500">
                Block calls from outside your country
              </p>
            </div>
            <Switch
              checked={formData.blockInternational}
              onCheckedChange={(checked) =>
                updateField("blockInternational", checked)
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Block landline numbers</p>
              <p className="text-xs text-gray-500">
                Block calls from traditional landline phones
              </p>
            </div>
            <Switch
              checked={formData.blockLandline}
              onCheckedChange={(checked) =>
                updateField("blockLandline", checked)
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Require mobile numbers only</p>
              <p className="text-xs text-gray-500">
                Only respond to calls from mobile phones
              </p>
            </div>
            <Switch
              checked={formData.requireMobile}
              onCheckedChange={(checked) =>
                updateField("requireMobile", checked)
              }
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t">
          <div className="space-y-2">
            <Label htmlFor="whitelist">Whitelist Phone Numbers</Label>
            <Textarea
              id="whitelist"
              rows={3}
              value={formData.whitelist}
              onChange={(e) => updateField("whitelist", e.target.value)}
              placeholder="+1234567890, +0987654321"
            />
            <p className="text-xs text-gray-500">
              Comma-separated. These numbers will never be blocked.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="blacklist">Blacklist Phone Numbers</Label>
            <Textarea
              id="blacklist"
              rows={3}
              value={formData.blacklist}
              onChange={(e) => updateField("blacklist", e.target.value)}
              placeholder="+1234567890, +0987654321"
            />
            <p className="text-xs text-gray-500">
              Comma-separated. These numbers will always be blocked.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} isLoading={isSaving}>
          Save Changes
        </Button>
      </div>
    </div>
  )
}
