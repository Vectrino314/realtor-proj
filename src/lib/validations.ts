import { z } from 'zod'

export const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  businessName: z.string().optional(),
  phoneNumber: z.string().optional(),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: 'You must accept the terms of service',
  }),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
})

export const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const phoneSettingsSchema = z.object({
  businessPhone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format'),
  twilioAccountSid: z.string().min(1, 'Twilio Account SID is required'),
  twilioAuthToken: z.string().min(1, 'Twilio Auth Token is required'),
  timezone: z.string(),
  automationEnabled: z.boolean(),
})

export const smsSettingsSchema = z.object({
  smsTemplate: z.string().min(1, 'SMS template is required'),
  afterHoursTemplate: z.string().optional(),
  calendarLink: z.string().url().optional().or(z.literal('')),
})

export const businessHoursSchema = z.array(
  z.object({
    dayOfWeek: z.number().min(0).max(6),
    startTime: z.string().nullable(),
    endTime: z.string().nullable(),
    isClosed: z.boolean(),
  })
)

export const crmSettingsSchema = z.object({
  crmType: z.enum(['hubspot', 'salesforce', 'gohighlevel', 'googlesheets', 'none']),
  apiKey: z.string().optional(),
  additionalConfig: z.record(z.string(), z.unknown()).optional(),
  isActive: z.boolean(),
})

export const spamSettingsSchema = z.object({
  sensitivity: z.enum(['low', 'medium', 'high']),
  blockRobocallers: z.boolean(),
  blockVoip: z.boolean(),
  blockInternational: z.boolean(),
  blockLandline: z.boolean(),
  requireMobile: z.boolean(),
  whitelist: z.array(z.string()),
  blacklist: z.array(z.string()),
})

export const webhookPayloadSchema = z.object({
  phone_number: z.string(),
  caller_id: z.string(),
  timestamp: z.string(),
  call_duration: z.number().optional().default(0),
  call_status: z.string().optional(),
})

export type SignupInput = z.infer<typeof signupSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type PhoneSettingsInput = z.infer<typeof phoneSettingsSchema>
export type SmsSettingsInput = z.infer<typeof smsSettingsSchema>
export type BusinessHoursInput = z.infer<typeof businessHoursSchema>
export type CrmSettingsInput = z.infer<typeof crmSettingsSchema>
export type SpamSettingsInput = z.infer<typeof spamSettingsSchema>
export type WebhookPayload = z.infer<typeof webhookPayloadSchema>
