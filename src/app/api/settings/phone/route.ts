import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { encrypt } from "@/lib/encryption"
import { phoneSettingsSchema } from "@/lib/validations"

export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = phoneSettingsSchema.safeParse(body)

    if (!validatedData.success) {
      return NextResponse.json(
        { error: validatedData.error.issues[0].message },
        { status: 400 }
      )
    }

    const { businessPhone, twilioAccountSid, twilioAuthToken, timezone, automationEnabled } =
      validatedData.data

    await prisma.settings.upsert({
      where: { userId: user.id },
      update: {
        businessPhone,
        twilioAccountSid: encrypt(twilioAccountSid),
        twilioAuthToken: encrypt(twilioAuthToken),
        timezone,
        automationEnabled,
      },
      create: {
        userId: user.id,
        businessPhone,
        twilioAccountSid: encrypt(twilioAccountSid),
        twilioAuthToken: encrypt(twilioAuthToken),
        timezone,
        automationEnabled,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to update phone settings:", error)
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    )
  }
}
