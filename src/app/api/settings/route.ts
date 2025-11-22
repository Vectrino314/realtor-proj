import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const [settings, businessHours, crmIntegration, spamSettings] = await Promise.all([
      prisma.settings.findUnique({ where: { userId: user.id } }),
      prisma.businessHours.findMany({
        where: { userId: user.id },
        orderBy: { dayOfWeek: "asc" },
      }),
      prisma.crmIntegration.findUnique({ where: { userId: user.id } }),
      prisma.spamSettings.findUnique({ where: { userId: user.id } }),
    ])

    // Mask sensitive data
    const maskedSettings = settings
      ? {
          ...settings,
          twilioAccountSid: settings.twilioAccountSid
            ? `${settings.twilioAccountSid.substring(0, 8)}...`
            : null,
          twilioAuthToken: settings.twilioAuthToken ? "••••••••" : null,
        }
      : null

    const maskedCrm = crmIntegration
      ? {
          ...crmIntegration,
          apiKey: crmIntegration.apiKey ? "••••••••" : null,
        }
      : null

    return NextResponse.json({
      settings: maskedSettings,
      businessHours,
      crmIntegration: maskedCrm,
      spamSettings,
    })
  } catch (error) {
    console.error("Failed to fetch settings:", error)
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    )
  }
}
