import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { crmType, apiKey, additionalConfig } = await request.json()

    if (crmType === "none") {
      return NextResponse.json({ success: true, message: "No CRM selected" })
    }

    switch (crmType) {
      case "hubspot": {
        if (!apiKey) {
          return NextResponse.json(
            { success: false, message: "API key is required" },
            { status: 400 }
          )
        }

        const response = await fetch(
          "https://api.hubapi.com/crm/v3/objects/contacts?limit=1",
          {
            headers: {
              Authorization: `Bearer ${apiKey}`,
            },
          }
        )

        if (!response.ok) {
          return NextResponse.json(
            { success: false, message: "Invalid HubSpot API key" },
            { status: 400 }
          )
        }

        return NextResponse.json({
          success: true,
          message: "Successfully connected to HubSpot",
        })
      }

      case "salesforce": {
        // Simplified Salesforce test - in production would use OAuth
        const { username, password, securityToken } = additionalConfig || {}
        if (!username || !password || !securityToken) {
          return NextResponse.json(
            { success: false, message: "All Salesforce credentials are required" },
            { status: 400 }
          )
        }

        // In production, this would actually authenticate with Salesforce
        return NextResponse.json({
          success: true,
          message: "Salesforce credentials received (full validation requires OAuth setup)",
        })
      }

      case "gohighlevel": {
        if (!apiKey) {
          return NextResponse.json(
            { success: false, message: "API key is required" },
            { status: 400 }
          )
        }

        const response = await fetch(
          "https://rest.gohighlevel.com/v1/users/",
          {
            headers: {
              Authorization: `Bearer ${apiKey}`,
            },
          }
        )

        if (!response.ok) {
          return NextResponse.json(
            { success: false, message: "Invalid GoHighLevel API key" },
            { status: 400 }
          )
        }

        return NextResponse.json({
          success: true,
          message: "Successfully connected to GoHighLevel",
        })
      }

      case "googlesheets": {
        const { sheetUrl } = additionalConfig || {}
        if (!sheetUrl) {
          return NextResponse.json(
            { success: false, message: "Sheet URL is required" },
            { status: 400 }
          )
        }

        // Validate sheet URL format
        if (!sheetUrl.includes("docs.google.com/spreadsheets")) {
          return NextResponse.json(
            { success: false, message: "Invalid Google Sheets URL" },
            { status: 400 }
          )
        }

        return NextResponse.json({
          success: true,
          message: "Google Sheets URL validated (ensure sheet is shared with service account)",
        })
      }

      default:
        return NextResponse.json(
          { success: false, message: "Unknown CRM type" },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error("CRM test error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to test CRM connection" },
      { status: 500 }
    )
  }
}
