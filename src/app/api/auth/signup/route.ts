import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { hashPassword, generateToken, setAuthCookie } from "@/lib/auth"
import { signupSchema } from "@/lib/validations"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = signupSchema.safeParse(body)

    if (!validatedData.success) {
      return NextResponse.json(
        { error: validatedData.error.issues[0].message },
        { status: 400 }
      )
    }

    const { email, password, fullName, businessName, phoneNumber } = validatedData.data

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 400 }
      )
    }

    // Hash password and create user
    const passwordHash = await hashPassword(password)

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName,
        businessName: businessName || null,
        phoneNumber: phoneNumber || null,
        // Create default settings
        settings: {
          create: {
            smsTemplate: "Hi! I missed your call. I'm {business_name} and I'd love to help you. Feel free to schedule a call: {callback_link}",
            afterHoursTemplate: "Thanks for calling! We're currently closed but I'll get back to you first thing tomorrow. - {business_name}",
          },
        },
        // Create default spam settings
        spamSettings: {
          create: {},
        },
        // Create default billing
        billing: {
          create: {
            billingCycleStart: new Date(),
            billingCycleEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        },
        // Create default business hours (Mon-Fri 9-5)
        businessHours: {
          create: [
            { dayOfWeek: 0, isClosed: true }, // Sunday
            { dayOfWeek: 1, startTime: "09:00", endTime: "17:00" },
            { dayOfWeek: 2, startTime: "09:00", endTime: "17:00" },
            { dayOfWeek: 3, startTime: "09:00", endTime: "17:00" },
            { dayOfWeek: 4, startTime: "09:00", endTime: "17:00" },
            { dayOfWeek: 5, startTime: "09:00", endTime: "17:00" },
            { dayOfWeek: 6, isClosed: true }, // Saturday
          ],
        },
        // Create default CRM integration
        crmIntegration: {
          create: {},
        },
      },
    })

    // Generate token and set cookie
    const token = generateToken({ userId: user.id, email: user.email })
    await setAuthCookie(token)

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        businessName: user.businessName,
      },
    })
  } catch (error) {
    console.error("Signup error:", error)
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 }
    )
  }
}
