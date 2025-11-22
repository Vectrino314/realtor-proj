import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { spamSettingsSchema } from "@/lib/validations"

export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = spamSettingsSchema.safeParse(body)

    if (!validatedData.success) {
      return NextResponse.json(
        { error: validatedData.error.issues[0].message },
        { status: 400 }
      )
    }

    const {
      sensitivity,
      blockRobocallers,
      blockVoip,
      blockInternational,
      blockLandline,
      requireMobile,
      whitelist,
      blacklist,
    } = validatedData.data

    await prisma.spamSettings.upsert({
      where: { userId: user.id },
      update: {
        sensitivity: sensitivity as "low" | "medium" | "high",
        blockRobocallers,
        blockVoip,
        blockInternational,
        blockLandline,
        requireMobile,
        whitelist,
        blacklist,
      },
      create: {
        userId: user.id,
        sensitivity: sensitivity as "low" | "medium" | "high",
        blockRobocallers,
        blockVoip,
        blockInternational,
        blockLandline,
        requireMobile,
        whitelist,
        blacklist,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to update spam settings:", error)
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    )
  }
}
