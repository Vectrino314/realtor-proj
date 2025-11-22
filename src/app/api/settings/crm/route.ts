import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { encrypt } from "@/lib/encryption"
import { crmSettingsSchema } from "@/lib/validations"

export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = crmSettingsSchema.safeParse(body)

    if (!validatedData.success) {
      return NextResponse.json(
        { error: validatedData.error.issues[0].message },
        { status: 400 }
      )
    }

    const { crmType, apiKey, additionalConfig, isActive } = validatedData.data

    await prisma.crmIntegration.upsert({
      where: { userId: user.id },
      update: {
        crmType: crmType as "hubspot" | "salesforce" | "gohighlevel" | "googlesheets" | "none",
        apiKey: apiKey ? encrypt(apiKey) : null,
        additionalConfig: additionalConfig || null,
        isActive,
      },
      create: {
        userId: user.id,
        crmType: crmType as "hubspot" | "salesforce" | "gohighlevel" | "googlesheets" | "none",
        apiKey: apiKey ? encrypt(apiKey) : null,
        additionalConfig: additionalConfig || null,
        isActive,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to update CRM settings:", error)
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    )
  }
}
