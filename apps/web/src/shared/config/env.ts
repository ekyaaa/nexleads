export interface AppConfig {
  apiUrl: string
  isDev: boolean
  isProd: boolean
}

export const env: AppConfig = {
  apiUrl: import.meta.env.VITE_API_URL || '',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
}
