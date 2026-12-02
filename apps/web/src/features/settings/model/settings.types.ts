export type LlmProvider = 'deepseek' | 'openai' | 'gemini'

export type ReachoutDay = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export type ReachoutTimezone = 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura'

export interface LlmSettings {
  provider: LlmProvider
  model: string
  apiKey: string
  lastTestedAt: string | null
}

export interface EmailSettings {
  senderName: string
  senderEmail: string
  smtpOrProvider: string
  apiKey: string
  lastTestedAt: string | null
}

export interface WhatsAppSettings {
  senderNumber: string
  phoneNumberId: string
  accessToken: string
  lastTestedAt: string | null
}

export interface ReachoutScheduleSettings {
  enabled: boolean
  startTime: string
  endTime: string
  timezone: ReachoutTimezone
  activeDays: ReachoutDay[]
}

export interface IntegrationSettings {
  llm: LlmSettings
  email: EmailSettings
  whatsapp: WhatsAppSettings
  reachout: ReachoutScheduleSettings
  updatedAt: string | null
}

export interface IntegrationReadiness {
  llmConfigured: boolean
  emailConfigured: boolean
  whatsappConfigured: boolean
  configuredCount: number
  totalCount: number
}
