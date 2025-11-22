import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)

    // Current month stats
    const [totalCalls, leadsCaptures, spamBlocked, smsDelivered] = await Promise.all([
      prisma.call.count({
        where: {
          userId: user.id,
          callTimestamp: { gte: startOfMonth },
        },
      }),
      prisma.call.count({
        where: {
          userId: user.id,
          callTimestamp: { gte: startOfMonth },
          isSpam: false,
          smsSent: true,
        },
      }),
      prisma.call.count({
        where: {
          userId: user.id,
          callTimestamp: { gte: startOfMonth },
          isSpam: true,
        },
      }),
      prisma.call.count({
        where: {
          userId: user.id,
          callTimestamp: { gte: startOfMonth },
          smsDeliveryStatus: "delivered",
        },
      }),
    ])

    // Last month stats for comparison
    const [lastMonthCalls, lastMonthLeads] = await Promise.all([
      prisma.call.count({
        where: {
          userId: user.id,
          callTimestamp: { gte: startOfLastMonth, lte: endOfLastMonth },
        },
      }),
      prisma.call.count({
        where: {
          userId: user.id,
          callTimestamp: { gte: startOfLastMonth, lte: endOfLastMonth },
          isSpam: false,
          smsSent: true,
        },
      }),
    ])

    // Calculate trends
    const callsTrend = lastMonthCalls > 0
      ? Math.round(((totalCalls - lastMonthCalls) / lastMonthCalls) * 100)
      : 0
    const leadsTrend = lastMonthLeads > 0
      ? Math.round(((leadsCaptures - lastMonthLeads) / lastMonthLeads) * 100)
      : 0

    // Response rate
    const responseRate = totalCalls > 0
      ? Math.round((leadsCaptures / (totalCalls - spamBlocked)) * 100)
      : 0

    // SMS delivery rate
    const deliveryRate = leadsCaptures > 0
      ? Math.round((smsDelivered / leadsCaptures) * 100)
      : 0

    return NextResponse.json({
      stats: {
        totalCalls,
        leadsCaptures,
        spamBlocked,
        responseRate,
        deliveryRate,
        callsTrend,
        leadsTrend,
      },
    })
  } catch (error) {
    console.error("Failed to fetch dashboard analytics:", error)
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    )
  }
}
