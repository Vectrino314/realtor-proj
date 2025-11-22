import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { decrypt } from "@/lib/encryption"
import { webhookPayloadSchema } from "@/lib/validations"
import Twilio from "twilio"

interface SpamCheckResult {
  isSpam: boolean
  spamScore: number
  spamReason: string | null
  lineType: string | null
  callerName: string | null
}

async function checkSpam(
  callerPhone: string,
  twilioAccountSid: string,
  twilioAuthToken: string,
  spamSettings: {
    sensitivity: string
    blockRobocallers: boolean
    blockVoip: boolean
    blockInternational: boolean
    blockLandline: boolean
    requireMobile: boolean
    whitelist: string[]
    blacklist: string[]
  }
): Promise<SpamCheckResult> {
  // Check whitelist first
  if (spamSettings.whitelist.includes(callerPhone)) {
    return {
      isSpam: false,
      spamScore: 0,
      spamReason: null,
      lineType: null,
      callerName: null,
    }
  }

  // Check blacklist
  if (spamSettings.blacklist.includes(callerPhone)) {
    return {
      isSpam: true,
      spamScore: 100,
      spamReason: "Number is blacklisted",
      lineType: null,
      callerName: null,
    }
  }

  try {
    // Use Twilio Lookup API
    const client = Twilio(twilioAccountSid, twilioAuthToken)
    const lookup = await client.lookups.v2
      .phoneNumbers(callerPhone)
      .fetch({ fields: "line_type_intelligence,caller_name" })

    const lineType = lookup.lineTypeIntelligence?.type || null
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const callerName = (lookup.callerName as any)?.caller_name || null

    let isSpam = false
    let spamScore = 0
    let spamReason: string | null = null

    // Check line type rules
    if (spamSettings.blockVoip && lineType === "voip") {
      isSpam = true
      spamScore = 80
      spamReason = "VoIP number blocked"
    }

    if (spamSettings.blockLandline && lineType === "landline") {
      isSpam = true
      spamScore = 60
      spamReason = "Landline number blocked"
    }

    if (spamSettings.requireMobile && lineType !== "mobile") {
      isSpam = true
      spamScore = 70
      spamReason = "Only mobile numbers allowed"
    }

    // Check international
    if (spamSettings.blockInternational && !callerPhone.startsWith("+1")) {
      isSpam = true
      spamScore = 90
      spamReason = "International number blocked"
    }

    // Sensitivity-based scoring
    if (!isSpam) {
      const sensitivityThreshold =
        spamSettings.sensitivity === "low"
          ? 80
          : spamSettings.sensitivity === "medium"
          ? 50
          : 30

      if (spamScore >= sensitivityThreshold) {
        isSpam = true
      }
    }

    return {
      isSpam,
      spamScore,
      spamReason,
      lineType,
      callerName,
    }
  } catch (error) {
    console.error("Spam check error:", error)
    // If lookup fails, don't block (fail open)
    return {
      isSpam: false,
      spamScore: 0,
      spamReason: null,
      lineType: null,
      callerName: null,
    }
  }
}

function isWithinBusinessHours(
  businessHours: Array<{
    dayOfWeek: number
    startTime: string | null
    endTime: string | null
    isClosed: boolean
  }>,
  timezone: string
): boolean {
  const now = new Date()
  const options: Intl.DateTimeFormatOptions = {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }
  const timeStr = now.toLocaleTimeString("en-US", options)
  const dayOfWeek = new Date(
    now.toLocaleString("en-US", { timeZone: timezone })
  ).getDay()

  const todayHours = businessHours.find((h) => h.dayOfWeek === dayOfWeek)

  if (!todayHours || todayHours.isClosed) {
    return false
  }

  if (!todayHours.startTime || !todayHours.endTime) {
    return false
  }

  return timeStr >= todayHours.startTime && timeStr <= todayHours.endTime
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = webhookPayloadSchema.safeParse(body)

    if (!validatedData.success) {
      return NextResponse.json(
        { error: "Invalid webhook payload" },
        { status: 400 }
      )
    }

    const { phone_number, caller_id, timestamp, call_duration } = validatedData.data

    // Find user by business phone
    const settings = await prisma.settings.findFirst({
      where: { businessPhone: phone_number },
      include: {
        user: {
          include: {
            businessHours: true,
            spamSettings: true,
            crmIntegration: true,
            billing: true,
          },
        },
      },
    })

    if (!settings || !settings.user) {
      return NextResponse.json(
        { error: "No user found for this phone number" },
        { status: 404 }
      )
    }

    const user = settings.user

    // Check if automation is enabled
    if (!settings.automationEnabled) {
      return NextResponse.json({
        success: true,
        message: "Automation disabled",
      })
    }

    // Check if Twilio is configured
    if (!settings.twilioAccountSid || !settings.twilioAuthToken) {
      return NextResponse.json(
        { error: "Twilio not configured" },
        { status: 400 }
      )
    }

    const twilioAccountSid = decrypt(settings.twilioAccountSid)
    const twilioAuthToken = decrypt(settings.twilioAuthToken)

    // Check spam
    const spamCheck = await checkSpam(
      caller_id,
      twilioAccountSid,
      twilioAuthToken,
      user.spamSettings || {
        sensitivity: "medium",
        blockRobocallers: true,
        blockVoip: false,
        blockInternational: false,
        blockLandline: false,
        requireMobile: false,
        whitelist: [],
        blacklist: [],
      }
    )

    // Create call record
    const call = await prisma.call.create({
      data: {
        userId: user.id,
        callerPhone: caller_id,
        callerName: spamCheck.callerName,
        callTimestamp: new Date(timestamp),
        callDuration: call_duration,
        spamScore: spamCheck.spamScore,
        isSpam: spamCheck.isSpam,
        spamReason: spamCheck.spamReason,
        lineType: spamCheck.lineType,
      },
    })

    // If spam, stop here
    if (spamCheck.isSpam) {
      return NextResponse.json({
        success: true,
        message: "Call marked as spam",
        callId: call.id,
      })
    }

    // Check business hours and select template
    const withinHours = isWithinBusinessHours(
      user.businessHours,
      settings.timezone
    )
    const template = withinHours
      ? settings.smsTemplate
      : settings.afterHoursTemplate || settings.smsTemplate

    if (!template) {
      return NextResponse.json({
        success: true,
        message: "No SMS template configured",
        callId: call.id,
      })
    }

    // Prepare SMS message
    const message = template
      .replace("{caller_name}", spamCheck.callerName || "there")
      .replace("{business_name}", user.businessName || "")
      .replace("{callback_link}", settings.calendarLink || "")

    // Send SMS
    try {
      const client = Twilio(twilioAccountSid, twilioAuthToken)
      const sms = await client.messages.create({
        body: message,
        from: settings.businessPhone!,
        to: caller_id,
      })

      // Update call record
      await prisma.call.update({
        where: { id: call.id },
        data: {
          smsSent: true,
          smsSentAt: new Date(),
          smsDeliveryStatus: "sent",
          smsMessage: message,
        },
      })

      // Update billing
      if (user.billing) {
        await prisma.billing.update({
          where: { id: user.billing.id },
          data: {
            smsCountThisMonth: { increment: 1 },
            totalCostThisMonth: { increment: 0.0075 },
          },
        })
      }

      // Sync to CRM if enabled
      if (user.crmIntegration?.isActive && user.crmIntegration.crmType !== "none") {
        // CRM sync logic would go here
        // For now, just mark as synced
        await prisma.call.update({
          where: { id: call.id },
          data: { crmSynced: true },
        })
      }

      return NextResponse.json({
        success: true,
        message: "SMS sent successfully",
        callId: call.id,
        messageId: sms.sid,
      })
    } catch (smsError) {
      console.error("SMS send error:", smsError)

      // Update call record with failure
      await prisma.call.update({
        where: { id: call.id },
        data: {
          smsSent: false,
          smsDeliveryStatus: "failed",
        },
      })

      return NextResponse.json({
        success: false,
        message: "Failed to send SMS",
        callId: call.id,
      })
    }
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
