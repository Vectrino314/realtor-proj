// Type definitions for the application
// These mirror the Prisma schema but are defined manually for TypeScript

export interface User {
  id: string
  email: string
  passwordHash: string
  fullName: string
  businessName: string | null
  phoneNumber: string | null
  profilePhotoUrl: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Settings {
  id: string
  userId: string
  twilioAccountSid: string | null
  twilioAuthToken: string | null
  businessPhone: string | null
  timezone: string
  smsTemplate: string | null
  afterHoursTemplate: string | null
  calendarLink: string | null
  automationEnabled: boolean
  createdAt: Date
  updatedAt: Date
}

export interface BusinessHours {
  id: string
  userId: string
  dayOfWeek: number
  startTime: string | null
  endTime: string | null
  isClosed: boolean
}

export interface CrmIntegration {
  id: string
  userId: string
  crmType: 'hubspot' | 'salesforce' | 'gohighlevel' | 'googlesheets' | 'none'
  apiKey: string | null
  additionalConfig: Record<string, unknown> | null
  isActive: boolean
  lastTestedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface SpamSettings {
  id: string
  userId: string
  sensitivity: 'low' | 'medium' | 'high'
  blockRobocallers: boolean
  blockVoip: boolean
  blockInternational: boolean
  blockLandline: boolean
  requireMobile: boolean
  whitelist: string[]
  blacklist: string[]
}

export interface Call {
  id: string
  userId: string
  callerPhone: string
  callerName: string | null
  callTimestamp: Date
  callDuration: number
  spamScore: number | null
  isSpam: boolean | null
  spamReason: string | null
  lineType: string | null
  smsSent: boolean
  smsSentAt: Date | null
  smsDeliveryStatus: string | null
  smsMessage: string | null
  crmSynced: boolean
  crmLeadId: string | null
  notes: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Billing {
  id: string
  userId: string
  plan: 'basic' | 'pro' | 'enterprise'
  smsCountThisMonth: number
  totalCostThisMonth: number
  stripeCustomerId: string | null
  stripeSubscriptionId: string | null
  billingCycleStart: Date | null
  billingCycleEnd: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface Invoice {
  id: string
  userId: string
  invoiceDate: Date
  amount: number
  status: 'paid' | 'pending' | 'failed'
  stripeInvoiceId: string | null
  pdfUrl: string | null
}
