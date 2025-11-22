import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { format } from "date-fns"
import type { Call } from "@/types"

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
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

    const calls = await prisma.call.findMany({
      where,
      orderBy: { callTimestamp: "desc" },
    })

    // Generate CSV
    const headers = [
      "Date",
      "Time",
      "Caller Phone",
      "Caller Name",
      "Line Type",
      "Is Spam",
      "Spam Reason",
      "SMS Sent",
      "SMS Status",
      "CRM Synced",
    ]

    const rows = (calls as Call[]).map((call) => [
      format(new Date(call.callTimestamp), "yyyy-MM-dd"),
      format(new Date(call.callTimestamp), "HH:mm:ss"),
      call.callerPhone,
      call.callerName || "",
      call.lineType || "",
      call.isSpam ? "Yes" : "No",
      call.spamReason || "",
      call.smsSent ? "Yes" : "No",
      call.smsDeliveryStatus || "",
      call.crmSynced ? "Yes" : "No",
    ])

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n")

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="call-history-${format(new Date(), "yyyy-MM-dd")}.csv"`,
      },
    })
  } catch (error) {
    console.error("Failed to export calls:", error)
    return NextResponse.json(
      { error: "Failed to export calls" },
      { status: 500 }
    )
  }
}
