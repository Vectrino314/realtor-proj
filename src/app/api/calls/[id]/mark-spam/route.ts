import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    // Verify call belongs to user
    const call = await prisma.call.findFirst({
      where: { id, userId: user.id },
    })

    if (!call) {
      return NextResponse.json({ error: "Call not found" }, { status: 404 })
    }

    // Update call as spam
    await prisma.call.update({
      where: { id },
      data: {
        isSpam: true,
        spamReason: "Manually marked as spam",
      },
    })

    // Add to blacklist
    await prisma.spamSettings.update({
      where: { userId: user.id },
      data: {
        blacklist: {
          push: call.callerPhone,
        },
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to mark as spam:", error)
    return NextResponse.json(
      { error: "Failed to mark as spam" },
      { status: 500 }
    )
  }
}
