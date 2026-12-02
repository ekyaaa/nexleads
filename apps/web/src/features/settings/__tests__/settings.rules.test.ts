import { describe, expect, it } from 'vitest'
import { integrationSettingsDtoSchema } from '../api/settings.contracts'
import {
  deriveIntegrationReadiness,
  formatReachoutScheduleSummary,
  getDefaultIntegrationSettings,
  getDefaultReachoutSchedule,
  maskSecret,
  validateEmailConnectionInput,
  validateLlmConnectionInput,
  validateReachoutScheduleInput,
  validateWhatsAppConnectionInput,
} from '../model/settings.rules'

describe('Settings Contracts & Rules', () => {
  it('validates default integration settings via Zod schema', () => {
    const defaults = getDefaultIntegrationSettings()
    const parsed = integrationSettingsDtoSchema.safeParse(defaults)
    expect(parsed.success).toBe(true)

    const readiness = deriveIntegrationReadiness(defaults)
    expect(readiness).toEqual({
      llmConfigured: false,
      emailConfigured: false,
      whatsappConfigured: false,
      configuredCount: 0,
      totalCount: 3,
    })
  })

  it('computes readiness accurately when LLM, Email, and WhatsApp are filled', () => {
    const configured = {
      llm: {
        provider: 'deepseek' as const,
        model: 'deepseek-chat',
        apiKey: 'sk-1234567890abcdef',
        lastTestedAt: null,
      },
      email: {
        senderName: 'Sales NexLeads',
        senderEmail: 'sales@nexleads.co.id',
        smtpOrProvider: 'Resend',
        apiKey: 're_12345678',
        lastTestedAt: null,
      },
      whatsapp: {
        senderNumber: '+6281234567890',
        phoneNumberId: '1092837465',
        accessToken: 'EAAG123456789',
        lastTestedAt: null,
      },
      reachout: getDefaultReachoutSchedule(),
      updatedAt: null,
    }

    expect(integrationSettingsDtoSchema.safeParse(configured).success).toBe(true)
    expect(deriveIntegrationReadiness(configured)).toEqual({
      llmConfigured: true,
      emailConfigured: true,
      whatsappConfigured: true,
      configuredCount: 3,
      totalCount: 3,
    })
    expect(validateLlmConnectionInput(configured)).toBeNull()
    expect(validateEmailConnectionInput(configured)).toBeNull()
    expect(validateWhatsAppConnectionInput(configured)).toBeNull()
    expect(validateReachoutScheduleInput(configured)).toBeNull()
  })

  it('provides backward-compatible default reachout schedule when legacy payload omits reachout', () => {
    const legacyPayload = {
      llm: {
        provider: 'deepseek',
        model: 'deepseek-chat',
        apiKey: '',
        lastTestedAt: null,
      },
      email: {
        senderName: '',
        senderEmail: '',
        smtpOrProvider: 'Resend / SMTP',
        apiKey: '',
        lastTestedAt: null,
      },
      whatsapp: {
        senderNumber: '',
        phoneNumberId: '',
        accessToken: '',
        lastTestedAt: null,
      },
      updatedAt: null,
    }

    const parsed = integrationSettingsDtoSchema.safeParse(legacyPayload)
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.reachout).toEqual(getDefaultReachoutSchedule())
    }
  })

  it('rejects invalid email, WhatsApp, and reachout schedule windows', () => {
    const defaults = getDefaultIntegrationSettings()
    expect(validateLlmConnectionInput(defaults)).toContain('API Key LLM')
    expect(validateEmailConnectionInput(defaults)).toContain('email pengirim')
    expect(validateWhatsAppConnectionInput(defaults)).toContain('nomor pengirim')

    const badEmail = {
      ...defaults,
      email: {
        ...defaults.email,
        senderEmail: 'bukan-email',
      },
    }
    expect(integrationSettingsDtoSchema.safeParse(badEmail).success).toBe(false)

    const invalidTimeRange = {
      ...defaults,
      reachout: {
        ...defaults.reachout,
        startTime: '18:00',
        endTime: '09:00',
      },
    }
    expect(validateReachoutScheduleInput(invalidTimeRange)).toContain('lebih akhir')
    expect(integrationSettingsDtoSchema.safeParse(invalidTimeRange).success).toBe(false)

    const emptyActiveDays = {
      ...defaults,
      reachout: {
        ...defaults.reachout,
        enabled: true,
        activeDays: [],
      },
    }
    expect(validateReachoutScheduleInput(emptyActiveDays)).toContain('minimal satu hari')
    expect(integrationSettingsDtoSchema.safeParse(emptyActiveDays).success).toBe(false)
  })

  it('formats reachout schedule summary clearly', () => {
    expect(formatReachoutScheduleSummary(getDefaultReachoutSchedule())).toBe(
      'Sen - Jum, 08:30 - 17:00 WIB'
    )
    expect(
      formatReachoutScheduleSummary({
        enabled: true,
        startTime: '09:00',
        endTime: '15:30',
        timezone: 'Asia/Makassar',
        activeDays: ['mon', 'wed', 'fri'],
      })
    ).toBe('Sen, Rab, Jum, 09:00 - 15:30 WITA')
    expect(
      formatReachoutScheduleSummary({
        ...getDefaultReachoutSchedule(),
        enabled: false,
      })
    ).toContain('dijeda')
  })

  it('masks secrets safely for display', () => {
    expect(maskSecret('')).toBe('Belum diisi')
    expect(maskSecret('12345678')).toBe('••••••••')
    expect(maskSecret('sk-1234567890abcd')).toBe('sk-1••••abcd')
  })
})
