import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  MessageSquare,
  RotateCcw,
  Save,
  ShieldCheck,
} from 'lucide-react'
import { ActionButton, TextField, usePageHeader } from '@/shared/ui'
import {
  fetchSettings,
  resetSettingsStorage,
  saveSettings,
} from '../api/settings.api'
import { integrationSettingsDtoSchema } from '../api/settings.contracts'
import {
  deriveIntegrationReadiness,
  formatReachoutScheduleSummary,
  getDefaultIntegrationSettings,
  LLM_PROVIDER_OPTIONS,
  maskSecret,
  validateEmailConnectionInput,
  validateLlmConnectionInput,
  validateReachoutScheduleInput,
  validateWhatsAppConnectionInput,
} from '../model/settings.rules'
import type { IntegrationSettings, LlmProvider } from '../model/settings.types'
import { ReachoutScheduleSection } from './ReachoutScheduleSection'
import { SettingsSkeleton } from './SettingsSkeleton'

type SectionKey = 'llm' | 'email' | 'whatsapp' | 'reachout'

interface TestFeedback {
  type: 'success' | 'error'
  message: string
}

export const SettingsView: React.FC = () => {
  const [settings, setSettings] = useState<IntegrationSettings>(
    getDefaultIntegrationSettings
  )
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState<boolean>(false)

  const [revealedSecrets, setRevealedSecrets] = useState<
    Record<'llm' | 'email' | 'whatsapp', boolean>
  >({
    llm: false,
    email: false,
    whatsapp: false,
  })
  const [sectionFeedback, setSectionFeedback] = useState<
    Partial<Record<SectionKey, TestFeedback>>
  >({})
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const providerSelectId = useId()
  const modelSelectId = useId()

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev))
      toastTimerRef.current = null
    }, 3500)
  }, [])

  const loadInitialSettings = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const loaded = await fetchSettings()
      setSettings(loaded)
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : 'Gagal memuat konfigurasi dari penyimpanan lokal.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadInitialSettings()
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [loadInitialSettings])

  const readiness = useMemo(
    () => deriveIntegrationReadiness(settings),
    [settings]
  )

  const selectedProviderMeta = useMemo(() => {
    return (
      LLM_PROVIDER_OPTIONS.find((item) => item.id === settings.llm.provider) ||
      LLM_PROVIDER_OPTIONS[0]
    )
  }, [settings.llm.provider])

  const handleSaveAll = useCallback(async () => {
    setSaveError(null)
    const parsed = integrationSettingsDtoSchema.safeParse(settings)
    if (!parsed.success) {
      setSaveError(
        parsed.error.issues[0]?.message || 'Periksa kembali format input pengaturan.'
      )
      return
    }

    setIsSaving(true)
    try {
      const saved = await saveSettings(parsed.data)
      setSettings(saved)
      showToast('Pengaturan integrasi dan jadwal reachout berhasil disimpan.')
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : 'Gagal menyimpan pengaturan ke penyimpanan lokal.'
      )
    } finally {
      setIsSaving(false)
    }
  }, [settings, showToast])

  const handleReset = useCallback(async () => {
    const defaults = await resetSettingsStorage()
    setSettings(defaults)
    setSectionFeedback({})
    setSaveError(null)
    showToast('Pengaturan integrasi dikembalikan ke kondisi awal.')
  }, [showToast])

  const handleProviderChange = (provider: LlmProvider) => {
    const meta =
      LLM_PROVIDER_OPTIONS.find((item) => item.id === provider) ||
      LLM_PROVIDER_OPTIONS[0]
    setSettings((prev) => ({
      ...prev,
      llm: {
        ...prev.llm,
        provider,
        model: meta.defaultModel,
      },
    }))
  }

  const handleTestConnection = async (section: SectionKey) => {
    const nowIso = new Date().toISOString()

    if (section === 'llm') {
      const error = validateLlmConnectionInput(settings)
      if (error) {
        setSectionFeedback((prev) => ({
          ...prev,
          llm: { type: 'error', message: error },
        }))
        return
      }
      const next: IntegrationSettings = {
        ...settings,
        llm: { ...settings.llm, lastTestedAt: nowIso },
      }
      const saved = await saveSettings(next)
      setSettings(saved)
      setSectionFeedback((prev) => ({
        ...prev,
        llm: {
          type: 'success',
          message: `Format API Key ${selectedProviderMeta.label} (${settings.llm.model}) valid dan tersimpan untuk demo lokal.`,
        },
      }))
      return
    }

    if (section === 'email') {
      const error = validateEmailConnectionInput(settings)
      if (error) {
        setSectionFeedback((prev) => ({
          ...prev,
          email: { type: 'error', message: error },
        }))
        return
      }
      const next: IntegrationSettings = {
        ...settings,
        email: { ...settings.email, lastTestedAt: nowIso },
      }
      const saved = await saveSettings(next)
      setSettings(saved)
      setSectionFeedback((prev) => ({
        ...prev,
        email: {
          type: 'success',
          message: `Konfigurasi Email (${settings.email.senderEmail}) valid dan siap dipakai.`,
        },
      }))
      return
    }

    const error = validateWhatsAppConnectionInput(settings)
    if (error) {
      setSectionFeedback((prev) => ({
        ...prev,
        whatsapp: { type: 'error', message: error },
      }))
      return
    }
    const next: IntegrationSettings = {
      ...settings,
      whatsapp: { ...settings.whatsapp, lastTestedAt: nowIso },
    }
    const saved = await saveSettings(next)
    setSettings(saved)
    setSectionFeedback((prev) => ({
      ...prev,
      whatsapp: {
        type: 'success',
        message: `Konfigurasi WhatsApp (${settings.whatsapp.senderNumber}) valid dan siap dipakai.`,
      },
    }))
  }

  const handleSaveReachoutSchedule = async () => {
    const error = validateReachoutScheduleInput(settings)
    if (error) {
      setSectionFeedback((prev) => ({
        ...prev,
        reachout: { type: 'error', message: error },
      }))
      return
    }

    const parsed = integrationSettingsDtoSchema.safeParse(settings)
    if (!parsed.success) {
      setSectionFeedback((prev) => ({
        ...prev,
        reachout: {
          type: 'error',
          message: parsed.error.issues[0]?.message || 'Format jadwal reachout tidak valid.',
        },
      }))
      return
    }

    setIsSaving(true)
    try {
      const saved = await saveSettings(parsed.data)
      setSettings(saved)
      const summary = formatReachoutScheduleSummary(saved.reachout)
      setSectionFeedback((prev) => ({
        ...prev,
        reachout: {
          type: 'success',
          message: `Jadwal reachout tersimpan (${summary}).`,
        },
      }))
      showToast(`Jadwal reachout disimpan: ${summary}`)
    } catch (err) {
      setSectionFeedback((prev) => ({
        ...prev,
        reachout: {
          type: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'Gagal menyimpan jadwal reachout.',
        },
      }))
    } finally {
      setIsSaving(false)
    }
  }

  const headerActions = useMemo(
    () => (
      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        <ActionButton
          variant="outline"
          icon={<RotateCcw className="w-4 h-4" aria-hidden="true" />}
          onClick={handleReset}
          className="min-h-[44px] border-stone-300 text-stone-800 hover:bg-stone-100"
        >
          Reset
        </ActionButton>
        <ActionButton
          variant="brand"
          icon={<Save className="w-4 h-4" aria-hidden="true" />}
          onClick={handleSaveAll}
          disabled={isSaving || isLoading}
          className="min-h-[44px]"
        >
          {isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </ActionButton>
      </div>
    ),
    [handleReset, handleSaveAll, isLoading, isSaving]
  )

  usePageHeader({
    category: 'Integrasi & Kredensial',
    title: 'Settings & API Configuration',
    subtitle:
      'Atur API Key LLM, kredensial pengirim Email, dan konfigurasi WhatsApp Business.',
    actions: headerActions,
  })

  if (isLoading) {
    return <SettingsSkeleton />
  }

  if (loadError) {
    return (
      <div className="w-full max-w-[1600px] mx-auto p-6 rounded-2xl bg-white border border-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 min-w-0">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-stone-900">
              Gagal memuat pengaturan
            </h2>
            <p className="text-xs text-stone-700 mt-1">{loadError}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ActionButton
            variant="secondary"
            onClick={() => void loadInitialSettings()}
            className="min-h-[44px]"
          >
            Coba Lagi
          </ActionButton>
          <ActionButton
            variant="outline"
            onClick={() => void handleReset()}
            className="min-h-[44px]"
          >
            Reset Penyimpanan
          </ActionButton>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-8 min-w-0">
      {/* Readiness Summary Bar */}
      <section
        aria-label="Ringkasan kesiapan integrasi"
        className="p-5 rounded-2xl bg-white border border-stone-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#007B8A] shrink-0">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-stone-900">
              Kesiapan Integrasi ({readiness.configuredCount} dari {readiness.totalCount} terkonfigurasi)
            </h2>
            <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
              Kredensial disimpan di penyimpanan lokal browser (mode prototipe) dan divalidasi dengan skema Zod.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
              readiness.llmConfigured
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-stone-100 text-stone-700 border-stone-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
            <span>LLM: {readiness.llmConfigured ? 'Siap' : 'Belum Diisi'}</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
              readiness.emailConfigured
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-stone-100 text-stone-700 border-stone-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Email: {readiness.emailConfigured ? 'Siap' : 'Belum Diisi'}</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
              readiness.whatsappConfigured
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-stone-100 text-stone-700 border-stone-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>WhatsApp: {readiness.whatsappConfigured ? 'Siap' : 'Belum Diisi'}</span>
          </span>
        </div>
      </section>

      {saveError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-xs font-medium text-rose-800"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{saveError}</span>
        </div>
      )}

      {/* 3 Integration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
        {/* 1. LLM API Key */}
        <section
          aria-labelledby="settings-llm-heading"
          className="h-full min-w-0 p-5 sm:p-6 rounded-2xl bg-white border border-stone-200 flex flex-col gap-4"
        >
          <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center text-[#007B8A] shrink-0">
                <KeyRound className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 id="settings-llm-heading" className="text-sm font-bold text-stone-900">
                  LLM Provider & API Key
                </h2>
                <p className="text-xs text-stone-600">
                  Untuk riset perusahaan, skor ICP, dan draf pesan.
                </p>
              </div>
            </div>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                readiness.llmConfigured
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {readiness.llmConfigured ? 'Tersimpan' : 'Wajib Diisi'}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={providerSelectId}
              className="text-sm font-semibold text-stone-900"
            >
              Provider LLM
            </label>
            <select
              id={providerSelectId}
              value={settings.llm.provider}
              onChange={(e) => handleProviderChange(e.target.value as LlmProvider)}
              className="w-full min-h-[44px] rounded-xl bg-white border border-stone-500 hover:border-stone-700 px-3.5 text-sm text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] cursor-pointer"
            >
              {LLM_PROVIDER_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={modelSelectId}
              className="text-sm font-semibold text-stone-900"
            >
              Model Utama
            </label>
            <select
              id={modelSelectId}
              value={settings.llm.model}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  llm: { ...prev.llm, model: e.target.value },
                }))
              }
              className="w-full min-h-[44px] rounded-xl bg-white border border-stone-500 hover:border-stone-700 px-3.5 text-sm text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] cursor-pointer"
            >
              {selectedProviderMeta.models.map((modelName) => (
                <option key={modelName} value={modelName}>
                  {modelName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <TextField
              label="API Key LLM"
              required
              type={revealedSecrets.llm ? 'text' : 'password'}
              value={settings.llm.apiKey}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  llm: { ...prev.llm, apiKey: e.target.value },
                }))
              }
              placeholder={selectedProviderMeta.keyPlaceholder}
              helperText={`Status tersimpan: ${maskSecret(settings.llm.apiKey)}`}
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() =>
                setRevealedSecrets((prev) => ({ ...prev, llm: !prev.llm }))
              }
              aria-label={revealedSecrets.llm ? 'Sembunyikan API Key LLM' : 'Tampilkan API Key LLM'}
              aria-pressed={revealedSecrets.llm}
              className="mb-6 min-w-[44px] min-h-[44px] rounded-xl border border-stone-400 bg-white hover:bg-stone-100 text-stone-700 flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
            >
              {revealedSecrets.llm ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="mt-auto flex flex-col gap-3 pt-2 border-t border-stone-100">
            <div className="flex items-center justify-between gap-2">
              <ActionButton
                variant="secondary"
                onClick={() => void handleTestConnection('llm')}
                className="min-h-[44px]"
              >
                Uji Koneksi LLM
              </ActionButton>
              {settings.llm.lastTestedAt && (
                <span className="text-[11px] text-stone-600">
                  Teruji: {new Date(settings.llm.lastTestedAt).toLocaleTimeString('id-ID')}
                </span>
              )}
            </div>

            {sectionFeedback.llm && (
              <div
                role={sectionFeedback.llm.type === 'error' ? 'alert' : 'status'}
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  sectionFeedback.llm.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {sectionFeedback.llm.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{sectionFeedback.llm.message}</span>
              </div>
            )}
          </div>
        </section>

        {/* 2. Email Configuration */}
        <section
          aria-labelledby="settings-email-heading"
          className="h-full min-w-0 p-5 sm:p-6 rounded-2xl bg-white border border-stone-200 flex flex-col gap-4"
        >
          <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center text-[#007B8A] shrink-0">
                <Mail className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 id="settings-email-heading" className="text-sm font-bold text-stone-900">
                  Konfigurasi Email
                </h2>
                <p className="text-xs text-stone-600">
                  Identitas pengirim dan kredensial SMTP / API email.
                </p>
              </div>
            </div>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                readiness.emailConfigured
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-stone-100 text-stone-700 border-stone-200'
              }`}
            >
              {readiness.emailConfigured ? 'Tersimpan' : 'Belum Diatur'}
            </span>
          </div>

          <TextField
            label="Nama Pengirim"
            value={settings.email.senderName}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                email: { ...prev.email, senderName: e.target.value },
              }))
            }
            placeholder="Contoh: Tim Sales PT Maju Bersama"
          />

          <TextField
            label="Email Pengirim"
            type="email"
            value={settings.email.senderEmail}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                email: { ...prev.email, senderEmail: e.target.value },
              }))
            }
            placeholder="sales@perusahaananda.co.id"
          />

          <TextField
            label="Provider / Host SMTP"
            value={settings.email.smtpOrProvider}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                email: { ...prev.email, smtpOrProvider: e.target.value },
              }))
            }
            placeholder="Resend / SendGrid / smtp.domain.com"
          />

          <div className="flex items-end gap-2">
            <TextField
              label="API Key / Password SMTP"
              type={revealedSecrets.email ? 'text' : 'password'}
              value={settings.email.apiKey}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  email: { ...prev.email, apiKey: e.target.value },
                }))
              }
              placeholder="re_... atau SMTP app password"
              helperText={`Status tersimpan: ${maskSecret(settings.email.apiKey)}`}
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() =>
                setRevealedSecrets((prev) => ({ ...prev, email: !prev.email }))
              }
              aria-label={revealedSecrets.email ? 'Sembunyikan kredensial Email' : 'Tampilkan kredensial Email'}
              aria-pressed={revealedSecrets.email}
              className="mb-6 min-w-[44px] min-h-[44px] rounded-xl border border-stone-400 bg-white hover:bg-stone-100 text-stone-700 flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
            >
              {revealedSecrets.email ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="mt-auto flex flex-col gap-3 pt-2 border-t border-stone-100">
            <div className="flex items-center justify-between gap-2">
              <ActionButton
                variant="secondary"
                onClick={() => void handleTestConnection('email')}
                className="min-h-[44px]"
              >
                Uji Koneksi Email
              </ActionButton>
              {settings.email.lastTestedAt && (
                <span className="text-[11px] text-stone-600">
                  Teruji: {new Date(settings.email.lastTestedAt).toLocaleTimeString('id-ID')}
                </span>
              )}
            </div>

            {sectionFeedback.email && (
              <div
                role={sectionFeedback.email.type === 'error' ? 'alert' : 'status'}
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  sectionFeedback.email.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {sectionFeedback.email.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{sectionFeedback.email.message}</span>
              </div>
            )}
          </div>
        </section>

        {/* 3. WhatsApp Configuration */}
        <section
          aria-labelledby="settings-wa-heading"
          className="md:col-span-2 xl:col-span-1 h-full min-w-0 p-5 sm:p-6 rounded-2xl bg-white border border-stone-200 flex flex-col gap-4"
        >
          <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700 shrink-0">
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 id="settings-wa-heading" className="text-sm font-bold text-stone-900">
                  Konfigurasi WhatsApp
                </h2>
                <p className="text-xs text-stone-600">
                  Nomor pengirim dan kredensial WhatsApp Business API.
                </p>
              </div>
            </div>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                readiness.whatsappConfigured
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-stone-100 text-stone-700 border-stone-200'
              }`}
            >
              {readiness.whatsappConfigured ? 'Tersimpan' : 'Belum Diatur'}
            </span>
          </div>

          <TextField
            label="Nomor Pengirim WhatsApp"
            type="tel"
            value={settings.whatsapp.senderNumber}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                whatsapp: { ...prev.whatsapp, senderNumber: e.target.value },
              }))
            }
            placeholder="+6281234567890"
          />

          <TextField
            label="Phone Number ID / WABA ID"
            value={settings.whatsapp.phoneNumberId}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                whatsapp: { ...prev.whatsapp, phoneNumberId: e.target.value },
              }))
            }
            placeholder="Contoh: 109283746512345"
          />

          <div className="flex items-end gap-2">
            <TextField
              label="Access Token WhatsApp"
              type={revealedSecrets.whatsapp ? 'text' : 'password'}
              value={settings.whatsapp.accessToken}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  whatsapp: { ...prev.whatsapp, accessToken: e.target.value },
                }))
              }
              placeholder="EAAG..."
              helperText={`Status tersimpan: ${maskSecret(settings.whatsapp.accessToken)}`}
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() =>
                setRevealedSecrets((prev) => ({
                  ...prev,
                  whatsapp: !prev.whatsapp,
                }))
              }
              aria-label={
                revealedSecrets.whatsapp
                  ? 'Sembunyikan Access Token WhatsApp'
                  : 'Tampilkan Access Token WhatsApp'
              }
              aria-pressed={revealedSecrets.whatsapp}
              className="mb-6 min-w-[44px] min-h-[44px] rounded-xl border border-stone-400 bg-white hover:bg-stone-100 text-stone-700 flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
            >
              {revealedSecrets.whatsapp ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="mt-auto flex flex-col gap-3 pt-2 border-t border-stone-100">
            <div className="flex items-center justify-between gap-2">
              <ActionButton
                variant="secondary"
                onClick={() => void handleTestConnection('whatsapp')}
                className="min-h-[44px]"
              >
                Uji Koneksi WhatsApp
              </ActionButton>
              {settings.whatsapp.lastTestedAt && (
                <span className="text-[11px] text-stone-600">
                  Teruji: {new Date(settings.whatsapp.lastTestedAt).toLocaleTimeString('id-ID')}
                </span>
              )}
            </div>

            {sectionFeedback.whatsapp && (
              <div
                role={sectionFeedback.whatsapp.type === 'error' ? 'alert' : 'status'}
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  sectionFeedback.whatsapp.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {sectionFeedback.whatsapp.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{sectionFeedback.whatsapp.message}</span>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* 4. Reachout Schedule Window */}
      <ReachoutScheduleSection
        reachout={settings.reachout}
        onChange={(nextReachout) =>
          setSettings((prev) => ({
            ...prev,
            reachout: nextReachout,
          }))
        }
        onSaveSection={() => void handleSaveReachoutSchedule()}
        feedback={sectionFeedback.reachout}
        isSaving={isSaving}
      />

      {toastMessage && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 bg-[#181A20] text-white text-xs font-semibold rounded-full shadow-xl border border-white/10"
        >
          {toastMessage}
        </aside>
      )}
    </div>
  )
}
