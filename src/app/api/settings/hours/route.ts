import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { businessHoursSchema } from "@/lib/validations"

export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = businessHoursSchema.safeParse(body.businessHours)

    if (!validatedData.success) {
      return NextResponse.json(
        { error: validatedData.error.issues[0].message },
        { status: 400 }
      )
    }

    // Upsert each day's hours
    await Promise.all(
      validatedData.data.map((hour) =>
        prisma.businessHours.upsert({
          where: {
            userId_dayOfWeek: {
              userId: user.id,
              dayOfWeek: hour.dayOfWeek,
            },
          },
          update: {
            startTime: hour.isClosed ? null : hour.startTime,
            endTime: hour.isClosed ? null : hour.endTime,
            isClosed: hour.isClosed,
          },
          create: {
            userId: user.id,
            dayOfWeek: hour.dayOfWeek,
            startTime: hour.isClosed ? null : hour.startTime,
            endTime: hour.isClosed ? null : hour.endTime,
            isClosed: hour.isClosed,
          },
        })
      )
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to update business hours:", error)
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    )
  }
}
