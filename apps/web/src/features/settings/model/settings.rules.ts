import type {
  IntegrationReadiness,
  IntegrationSettings,
  LlmProvider,
  ReachoutDay,
  ReachoutScheduleSettings,
  ReachoutTimezone,
} from './settings.types'

export const LLM_PROVIDER_OPTIONS: {
  id: LlmProvider
  label: string
  defaultModel: string
  models: string[]
  keyPlaceholder: string
}[] = [
  {
    id: 'deepseek',
    label: 'DeepSeek',
    defaultModel: 'deepseek-chat',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    keyPlaceholder: 'sk-...',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4o'],
    keyPlaceholder: 'sk-proj-...',
  },
  {
    id: 'gemini',
    label: 'Google Gemini',
    defaultModel: 'gemini-2.5-flash',
    models: ['gemini-2.5-flash', 'gemini-2.5-pro'],
    keyPlaceholder: 'AIza...',
  },
]

export const REACHOUT_DAY_OPTIONS: {
  id: ReachoutDay
  shortLabel: string
  fullLabel: string
}[] = [
  { id: 'mon', shortLabel: 'Sen', fullLabel: 'Senin' },
  { id: 'tue', shortLabel: 'Sel', fullLabel: 'Selasa' },
  { id: 'wed', shortLabel: 'Rab', fullLabel: 'Rabu' },
  { id: 'thu', shortLabel: 'Kam', fullLabel: 'Kamis' },
  { id: 'fri', shortLabel: 'Jum', fullLabel: 'Jumat' },
  { id: 'sat', shortLabel: 'Sab', fullLabel: 'Sabtu' },
  { id: 'sun', shortLabel: 'Min', fullLabel: 'Minggu' },
]

export const REACHOUT_TIMEZONE_OPTIONS: {
  id: ReachoutTimezone
  shortLabel: string
  label: string
}[] = [
  {
    id: 'Asia/Jakarta',
    shortLabel: 'WIB',
    label: 'WIB (UTC+7, Jakarta, Bandung, Surabaya)',
  },
  {
    id: 'Asia/Makassar',
    shortLabel: 'WITA',
    label: 'WITA (UTC+8, Makassar, Denpasar, Balikpapan)',
  },
  {
    id: 'Asia/Jayapura',
    shortLabel: 'WIT',
    label: 'WIT (UTC+9, Jayapura, Ambon)',
  },
]

export function getDefaultReachoutSchedule(): ReachoutScheduleSettings {
  return {
    enabled: true,
    startTime: '08:30',
    endTime: '17:00',
    timezone: 'Asia/Jakarta',
    activeDays: ['mon', 'tue', 'wed', 'thu', 'fri'],
  }
}

export function getDefaultIntegrationSettings(): IntegrationSettings {
  return {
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
    reachout: getDefaultReachoutSchedule(),
    updatedAt: null,
  }
}

export function deriveIntegrationReadiness(
  settings: IntegrationSettings
): IntegrationReadiness {
  const llmConfigured = settings.llm.apiKey.trim().length >= 8
  const emailConfigured =
    settings.email.senderEmail.trim().length > 0 &&
    settings.email.apiKey.trim().length >= 6
  const whatsappConfigured =
    settings.whatsapp.senderNumber.trim().length >= 8 &&
    settings.whatsapp.phoneNumberId.trim().length >= 4 &&
    settings.whatsapp.accessToken.trim().length >= 8

  const configuredCount = [
    llmConfigured,
    emailConfigured,
    whatsappConfigured,
  ].filter(Boolean).length

  return {
    llmConfigured,
    emailConfigured,
    whatsappConfigured,
    configuredCount,
    totalCount: 3,
  }
}

export function maskSecret(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return 'Belum diisi'
  if (trimmed.length <= 8) return '••••••••'
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`
}

export function validateLlmConnectionInput(settings: IntegrationSettings): string | null {
  if (settings.llm.apiKey.trim().length < 8) {
    return 'Masukkan API Key LLM minimal 8 karakter sebelum menguji koneksi.'
  }
  return null
}

export function validateEmailConnectionInput(settings: IntegrationSettings): string | null {
  if (!settings.email.senderEmail.trim()) {
    return 'Masukkan email pengirim terlebih dahulu.'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email.senderEmail.trim())) {
    return 'Format email pengirim tidak valid.'
  }
  if (settings.email.apiKey.trim().length < 6) {
    return 'Masukkan SMTP password atau API Key provider email minimal 6 karakter.'
  }
  return null
}

export function validateWhatsAppConnectionInput(settings: IntegrationSettings): string | null {
  if (settings.whatsapp.senderNumber.trim().length < 8) {
    return 'Masukkan nomor pengirim WhatsApp Business terlebih dahulu.'
  }
  if (settings.whatsapp.phoneNumberId.trim().length < 4) {
    return 'Masukkan Phone Number ID atau Business Account ID.'
  }
  if (settings.whatsapp.accessToken.trim().length < 8) {
    return 'Masukkan Access Token WhatsApp Business minimal 8 karakter.'
  }
  return null
}

function toMinutes(hhmm: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim())
  if (!match) return null
  return Number(match[1]) * 60 + Number(match[2])
}

export function validateReachoutScheduleInput(
  settings: IntegrationSettings
): string | null {
  const { reachout } = settings
  const startMinutes = toMinutes(reachout.startTime)
  const endMinutes = toMinutes(reachout.endTime)

  if (startMinutes === null) {
    return 'Masukkan jam mulai reachout dengan format HH:MM.'
  }
  if (endMinutes === null) {
    return 'Masukkan jam selesai reachout dengan format HH:MM.'
  }
  if (endMinutes <= startMinutes) {
    return 'Jam selesai reachout harus lebih akhir dari jam mulai.'
  }
  if (reachout.enabled && reachout.activeDays.length === 0) {
    return 'Pilih minimal satu hari aktif untuk pengiriman reachout.'
  }
  return null
}

export function formatReachoutScheduleSummary(
  reachout: ReachoutScheduleSettings
): string {
  const tzMeta =
    REACHOUT_TIMEZONE_OPTIONS.find((item) => item.id === reachout.timezone) ||
    REACHOUT_TIMEZONE_OPTIONS[0]

  if (!reachout.enabled) {
    return 'Jadwal reachout dijeda (bebas waktu)'
  }

  const orderedSelected = REACHOUT_DAY_OPTIONS.filter((opt) =>
    reachout.activeDays.includes(opt.id)
  )
  const daysLabel =
    orderedSelected.length === 0
      ? 'Belum ada hari'
      : orderedSelected.length === 5 &&
          orderedSelected.map((d) => d.id).join(',') === 'mon,tue,wed,thu,fri'
        ? 'Sen - Jum'
        : orderedSelected.length === 7
          ? 'Setiap Hari'
          : orderedSelected.map((d) => d.shortLabel).join(', ')

  return `${daysLabel}, ${reachout.startTime} - ${reachout.endTime} ${tzMeta.shortLabel}`
}
