import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { twilioAccountSid, twilioAuthToken } = await request.json()

    if (!twilioAccountSid || !twilioAuthToken) {
      return NextResponse.json(
        { error: "Missing Twilio credentials" },
        { status: 400 }
      )
    }

    // Test Twilio connection by fetching account info
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${twilioAccountSid}.json`,
      {
        headers: {
          Authorization: `Basic ${Buffer.from(
            `${twilioAccountSid}:${twilioAuthToken}`
          ).toString("base64")}`,
        },
      }
    )

    if (!response.ok) {
      const error = await response.json()
      return NextResponse.json(
        { success: false, message: error.message || "Invalid credentials" },
        { status: 400 }
      )
    }

    const account = await response.json()

    return NextResponse.json({
      success: true,
      message: `Connected to account: ${account.friendly_name}`,
    })
  } catch (error) {
    console.error("Twilio test error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to connect to Twilio" },
      { status: 500 }
    )
  }
}
