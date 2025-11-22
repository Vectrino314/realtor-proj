"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"

interface CrmIntegration {
  id: string
  crmType: string
  apiKey: string | null
  additionalConfig: Record<string, string> | null
  isActive: boolean
}

interface CrmSettingsProps {
  crmIntegration: CrmIntegration
  onUpdate: (integration: CrmIntegration) => void
}

const CRM_TYPES = [
  { value: "none", label: "None" },
  { value: "hubspot", label: "HubSpot" },
  { value: "salesforce", label: "Salesforce" },
  { value: "gohighlevel", label: "GoHighLevel" },
  { value: "googlesheets", label: "Google Sheets" },
]

export function CrmSettings({ crmIntegration, onUpdate }: CrmSettingsProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
  const [formData, setFormData] = useState({
    crmType: crmIntegration.crmType,
    apiKey: crmIntegration.apiKey || "",
    additionalConfig: crmIntegration.additionalConfig || {},
    isActive: crmIntegration.isActive,
  })

  const updateField = (field: string, value: string | boolean | Record<string, string>) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const updateConfig = (key: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      additionalConfig: { ...prev.additionalConfig, [key]: value },
    }))
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch("/api/settings/crm", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        onUpdate({ ...crmIntegration, ...formData })
      }
    } finally {
      setIsSaving(false)
    }
  }

  const testConnection = async () => {
    setIsTesting(true)
    setTestResult(null)
    try {
      const response = await fetch("/api/settings/test-crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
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
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="crmType">Select CRM</Label>
          <Select
            id="crmType"
            value={formData.crmType}
            onChange={(e) => updateField("crmType", e.target.value)}
          >
            {CRM_TYPES.map((crm) => (
              <option key={crm.value} value={crm.value}>
                {crm.label}
              </option>
            ))}
          </Select>
        </div>

        {formData.crmType === "hubspot" && (
          <div className="space-y-2">
            <Label htmlFor="hubspotApiKey">HubSpot API Key</Label>
            <Input
              id="hubspotApiKey"
              type="password"
              value={formData.apiKey}
              onChange={(e) => updateField("apiKey", e.target.value)}
              placeholder="Enter your HubSpot API key"
            />
          </div>
        )}

        {formData.crmType === "salesforce" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="sfUsername">Username</Label>
              <Input
                id="sfUsername"
                value={formData.additionalConfig.username || ""}
                onChange={(e) => updateConfig("username", e.target.value)}
                placeholder="your@email.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sfPassword">Password</Label>
              <Input
                id="sfPassword"
                type="password"
                value={formData.additionalConfig.password || ""}
                onChange={(e) => updateConfig("password", e.target.value)}
                placeholder="Your Salesforce password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sfSecurityToken">Security Token</Label>
              <Input
                id="sfSecurityToken"
                type="password"
                value={formData.additionalConfig.securityToken || ""}
                onChange={(e) => updateConfig("securityToken", e.target.value)}
                placeholder="Your security token"
              />
            </div>
          </>
        )}

        {formData.crmType === "gohighlevel" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="ghlApiKey">API Key</Label>
              <Input
                id="ghlApiKey"
                type="password"
                value={formData.apiKey}
                onChange={(e) => updateField("apiKey", e.target.value)}
                placeholder="Your GoHighLevel API key"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ghlLocationId">Location ID</Label>
              <Input
                id="ghlLocationId"
                value={formData.additionalConfig.locationId || ""}
                onChange={(e) => updateConfig("locationId", e.target.value)}
                placeholder="Your location ID"
              />
            </div>
          </>
        )}

        {formData.crmType === "googlesheets" && (
          <div className="space-y-2">
            <Label htmlFor="sheetUrl">Google Sheet URL</Label>
            <Input
              id="sheetUrl"
              value={formData.additionalConfig.sheetUrl || ""}
              onChange={(e) => updateConfig("sheetUrl", e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
            />
            <p className="text-xs text-gray-500">
              Make sure the sheet is shared with our service account
            </p>
          </div>
        )}

        {formData.crmType !== "none" && (
          <>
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
              Test CRM Connection
            </Button>

            <div className="flex items-center justify-between py-4 border-t">
              <div>
                <Label>Auto-create leads in CRM</Label>
                <p className="text-sm text-gray-500">
                  Automatically sync new leads to your CRM
                </p>
              </div>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) => updateField("isActive", checked)}
              />
            </div>
          </>
        )}
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} isLoading={isSaving}>
          Save Changes
        </Button>
      </div>
    </div>
  )
}
