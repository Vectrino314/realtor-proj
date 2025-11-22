"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PhoneSettings } from "@/components/settings/phone-settings"
import { SmsSettings } from "@/components/settings/sms-settings"
import { BusinessHoursSettings } from "@/components/settings/business-hours-settings"
import { CrmSettings } from "@/components/settings/crm-settings"
import { SpamSettings } from "@/components/settings/spam-settings"

interface Settings {
  id: string
  businessPhone: string | null
  twilioAccountSid: string | null
  twilioAuthToken: string | null
  timezone: string
  automationEnabled: boolean
  smsTemplate: string | null
  afterHoursTemplate: string | null
  calendarLink: string | null
}

interface BusinessHour {
  id: string
  dayOfWeek: number
  startTime: string | null
  endTime: string | null
  isClosed: boolean
}

interface CrmIntegration {
  id: string
  crmType: string
  apiKey: string | null
  additionalConfig: Record<string, string> | null
  isActive: boolean
}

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

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [businessHours, setBusinessHours] = useState<BusinessHour[]>([])
  const [crmIntegration, setCrmIntegration] = useState<CrmIntegration | null>(null)
  const [spamSettings, setSpamSettings] = useState<SpamSettingsType | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await fetch("/api/settings")
      const data = await response.json()
      setSettings(data.settings)
      setBusinessHours(data.businessHours)
      setCrmIntegration(data.crmIntegration)
      setSpamSettings(data.spamSettings)
    } catch (error) {
      console.error("Failed to fetch settings:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Configure your lead capture automation
        </p>
      </div>

      <Tabs defaultValue="phone" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-flex">
          <TabsTrigger value="phone">Phone</TabsTrigger>
          <TabsTrigger value="sms">SMS</TabsTrigger>
          <TabsTrigger value="hours">Hours</TabsTrigger>
          <TabsTrigger value="crm">CRM</TabsTrigger>
          <TabsTrigger value="spam">Spam</TabsTrigger>
        </TabsList>

        <TabsContent value="phone">
          <Card>
            <CardHeader>
              <CardTitle>Phone & Integration Settings</CardTitle>
              <CardDescription>
                Connect your phone number and Twilio account
              </CardDescription>
            </CardHeader>
            <CardContent>
              {settings && (
                <PhoneSettings
                  settings={settings}
                  onUpdate={(updated) => setSettings({ ...settings, ...updated })}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sms">
          <Card>
            <CardHeader>
              <CardTitle>SMS Message Settings</CardTitle>
              <CardDescription>
                Customize your automated SMS responses
              </CardDescription>
            </CardHeader>
            <CardContent>
              {settings && (
                <SmsSettings
                  settings={settings}
                  onUpdate={(updated) => setSettings({ ...settings, ...updated })}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hours">
          <Card>
            <CardHeader>
              <CardTitle>Business Hours</CardTitle>
              <CardDescription>
                Set your availability for automatic responses
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BusinessHoursSettings
                businessHours={businessHours}
                onUpdate={setBusinessHours}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="crm">
          <Card>
            <CardHeader>
              <CardTitle>CRM Integration</CardTitle>
              <CardDescription>
                Connect your CRM to automatically sync leads
              </CardDescription>
            </CardHeader>
            <CardContent>
              {crmIntegration && (
                <CrmSettings
                  crmIntegration={crmIntegration}
                  onUpdate={setCrmIntegration}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="spam">
          <Card>
            <CardHeader>
              <CardTitle>Spam Filtering</CardTitle>
              <CardDescription>
                Configure spam detection and blocking rules
              </CardDescription>
            </CardHeader>
            <CardContent>
              {spamSettings && (
                <SpamSettings
                  spamSettings={spamSettings}
                  onUpdate={setSpamSettings}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
