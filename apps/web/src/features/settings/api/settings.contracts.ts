import { z } from 'zod'

const TIME_24H_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/

function parseTimeToMinutes(hhmm: string): number {
  const [hours, minutes] = hhmm.split(':').map(Number)
  return hours * 60 + minutes
}

export const llmProviderSchema = z.enum(['deepseek', 'openai', 'gemini'])

export const reachoutDaySchema = z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])

export const reachoutTimezoneSchema = z.enum([
  'Asia/Jakarta',
  'Asia/Makassar',
  'Asia/Jayapura',
])

export const DEFAULT_REACHOUT_SCHEDULE = {
  enabled: true,
  startTime: '08:30',
  endTime: '17:00',
  timezone: 'Asia/Jakarta' as const,
  activeDays: ['mon', 'tue', 'wed', 'thu', 'fri'] as (
    | 'mon'
    | 'tue'
    | 'wed'
    | 'thu'
    | 'fri'
    | 'sat'
    | 'sun'
  )[],
}

export const reachoutScheduleSchema = z
  .object({
    enabled: z.boolean(),
    startTime: z
      .string()
      .trim()
      .regex(TIME_24H_REGEX, 'Format jam mulai reachout tidak valid (HH:MM).'),
    endTime: z
      .string()
      .trim()
      .regex(TIME_24H_REGEX, 'Format jam selesai reachout tidak valid (HH:MM).'),
    timezone: reachoutTimezoneSchema,
    activeDays: z.array(reachoutDaySchema),
  })
  .superRefine((val, ctx) => {
    if (parseTimeToMinutes(val.endTime) <= parseTimeToMinutes(val.startTime)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endTime'],
        message: 'Jam selesai reachout harus lebih akhir dari jam mulai.',
      })
    }
    if (val.enabled && val.activeDays.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['activeDays'],
        message: 'Pilih minimal satu hari aktif untuk reachout.',
      })
    }
  })

export const llmSettingsSchema = z.object({
  provider: llmProviderSchema,
  model: z.string().trim().min(1, 'Model LLM wajib dipilih atau diisi.'),
  apiKey: z.string().trim(),
  lastTestedAt: z.string().nullable(),
})

export const emailSettingsSchema = z.object({
  senderName: z.string().trim(),
  senderEmail: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      'Format email pengirim tidak valid.'
    ),
  smtpOrProvider: z.string().trim(),
  apiKey: z.string().trim(),
  lastTestedAt: z.string().nullable(),
})

export const whatsappSettingsSchema = z.object({
  senderNumber: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^\+?[0-9\s-]{8,20}$/.test(val),
      'Format nomor WhatsApp tidak valid (gunakan awalan +62 atau 08).'
    ),
  phoneNumberId: z.string().trim(),
  accessToken: z.string().trim(),
  lastTestedAt: z.string().nullable(),
})

export const integrationSettingsDtoSchema = z.object({
  llm: llmSettingsSchema,
  email: emailSettingsSchema,
  whatsapp: whatsappSettingsSchema,
  reachout: reachoutScheduleSchema.default(DEFAULT_REACHOUT_SCHEDULE),
  updatedAt: z.string().nullable(),
})

export type IntegrationSettingsDto = z.infer<typeof integrationSettingsDtoSchema>
