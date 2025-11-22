import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const search = searchParams.get("search")
    const status = searchParams.get("status")
    const dateFrom = searchParams.get("dateFrom")
    const dateTo = searchParams.get("dateTo")

    const where: Record<string, unknown> = { userId: user.id }

    if (search) {
      where.callerPhone = { contains: search }
    }

    if (status && status !== "all") {
      switch (status) {
        case "spam":
          where.isSpam = true
          break
        case "sent":
          where.smsSent = true
          break
        case "delivered":
          where.smsDeliveryStatus = "delivered"
          break
        case "failed":
          where.smsDeliveryStatus = "failed"
          break
      }
    }

    if (dateFrom || dateTo) {
      where.callTimestamp = {}
      if (dateFrom) {
        (where.callTimestamp as Record<string, Date>).gte = new Date(dateFrom)
      }
      if (dateTo) {
        const endDate = new Date(dateTo)
        endDate.setHours(23, 59, 59, 999)
        ;(where.callTimestamp as Record<string, Date>).lte = endDate
      }
    }

    const [calls, total] = await Promise.all([
      prisma.call.findMany({
        where,
        orderBy: { callTimestamp: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.call.count({ where }),
    ])

    return NextResponse.json({
      calls,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    })
  } catch (error) {
    console.error("Failed to fetch calls:", error)
    return NextResponse.json(
      { error: "Failed to fetch calls" },
      { status: 500 }
    )
  }
}
