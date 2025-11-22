import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { smsSettingsSchema } from "@/lib/validations"

export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = smsSettingsSchema.safeParse(body)

    if (!validatedData.success) {
      return NextResponse.json(
        { error: validatedData.error.issues[0].message },
        { status: 400 }
      )
    }

    const { smsTemplate, afterHoursTemplate, calendarLink } = validatedData.data

    await prisma.settings.upsert({
      where: { userId: user.id },
      update: {
        smsTemplate,
        afterHoursTemplate: afterHoursTemplate || null,
        calendarLink: calendarLink || null,
      },
      create: {
        userId: user.id,
        smsTemplate,
        afterHoursTemplate: afterHoursTemplate || null,
        calendarLink: calendarLink || null,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to update SMS settings:", error)
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    )
  }
}
