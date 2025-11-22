import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const [billing, invoices] = await Promise.all([
      prisma.billing.findUnique({
        where: { userId: user.id },
      }),
      prisma.invoice.findMany({
        where: { userId: user.id },
        orderBy: { invoiceDate: "desc" },
        take: 12,
      }),
    ])

    return NextResponse.json({ billing, invoices })
  } catch (error) {
    console.error("Failed to fetch billing info:", error)
    return NextResponse.json(
      { error: "Failed to fetch billing info" },
      { status: 500 }
    )
  }
}
