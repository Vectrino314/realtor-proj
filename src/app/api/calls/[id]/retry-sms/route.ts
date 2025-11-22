import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { decrypt } from "@/lib/encryption"
import Twilio from "twilio"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    // Get call and settings
    const [call, settings] = await Promise.all([
      prisma.call.findFirst({
        where: { id, userId: user.id },
      }),
      prisma.settings.findUnique({
        where: { userId: user.id },
      }),
    ])

    if (!call) {
      return NextResponse.json({ error: "Call not found" }, { status: 404 })
    }

    if (!settings?.twilioAccountSid || !settings?.twilioAuthToken || !settings?.businessPhone) {
      return NextResponse.json(
        { error: "Twilio not configured" },
        { status: 400 }
      )
    }

    // Decrypt Twilio credentials
    const accountSid = decrypt(settings.twilioAccountSid)
    const authToken = decrypt(settings.twilioAuthToken)

    // Get user info for template
    const userInfo = await prisma.user.findUnique({
      where: { id: user.id },
      select: { businessName: true },
    })

    // Prepare SMS message
    let message = settings.smsTemplate || "Hi! I missed your call. Please call back or schedule a time to chat."
    message = message
      .replace("{caller_name}", call.callerName || "there")
      .replace("{business_name}", userInfo?.businessName || "")
      .replace("{callback_link}", settings.calendarLink || "")

    // Send SMS via Twilio
    const client = Twilio(accountSid, authToken)
    const sms = await client.messages.create({
      body: message,
      from: settings.businessPhone,
      to: call.callerPhone,
    })

    // Update call record
    await prisma.call.update({
      where: { id },
      data: {
        smsSent: true,
        smsSentAt: new Date(),
        smsDeliveryStatus: "sent",
        smsMessage: message,
      },
    })

    // Update billing
    await prisma.billing.update({
      where: { userId: user.id },
      data: {
        smsCountThisMonth: { increment: 1 },
        totalCostThisMonth: { increment: 0.0075 },
      },
    })

    return NextResponse.json({ success: true, messageId: sms.sid })
  } catch (error) {
    console.error("Failed to retry SMS:", error)
    return NextResponse.json(
      { error: "Failed to send SMS" },
      { status: 500 }
    )
  }
}
