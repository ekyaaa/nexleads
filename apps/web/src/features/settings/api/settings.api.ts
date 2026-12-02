import { integrationSettingsDtoSchema } from './settings.contracts'
import { getDefaultIntegrationSettings } from '../model/settings.rules'
import type { IntegrationSettings } from '../model/settings.types'

export const SETTINGS_STORAGE_KEY = 'nexleads_settings_v1'

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export async function fetchSettings(): Promise<IntegrationSettings> {
  const storage = getStorage()
  if (!storage) return getDefaultIntegrationSettings()

  const raw = storage.getItem(SETTINGS_STORAGE_KEY)
  if (raw === null) return getDefaultIntegrationSettings()

  let parsedJson: unknown
  try {
    parsedJson = JSON.parse(raw)
  } catch {
    throw new Error('Data pengaturan lokal rusak dan tidak dapat dibaca.')
  }

  const validated = integrationSettingsDtoSchema.safeParse(parsedJson)
  if (!validated.success) {
    throw new Error('Format pengaturan tersimpan tidak sesuai skema.')
  }

  return validated.data
}

export async function saveSettings(
  nextSettings: IntegrationSettings
): Promise<IntegrationSettings> {
  const payload: IntegrationSettings = {
    ...nextSettings,
    updatedAt: new Date().toISOString(),
  }
  const validated = integrationSettingsDtoSchema.parse(payload)
  const storage = getStorage()
  if (storage) {
    storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(validated))
  }
  return validated
}

export async function resetSettingsStorage(): Promise<IntegrationSettings> {
  const defaults = getDefaultIntegrationSettings()
  const storage = getStorage()
  if (storage) {
    storage.removeItem(SETTINGS_STORAGE_KEY)
  }
  return defaults
}
