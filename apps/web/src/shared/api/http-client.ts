import { ApiError } from './api-error'

export interface RequestOptions extends RequestInit {
  timeoutMs?: number
}

export class HttpClient {
  private readonly baseUrl: string

  constructor(baseUrl: string = '') {
    this.baseUrl = baseUrl
  }

  public async request<T = unknown>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { timeoutMs = 15000, ...fetchOptions } = options
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(fetchOptions.headers || {}),
        },
      })

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null)
        const category = response.status === 401 || response.status === 403
          ? 'UNAUTHORIZED'
          : response.status >= 500
          ? 'SERVER'
          : 'VALIDATION'

        throw new ApiError(
          errorBody?.message || `HTTP Request failed with status ${response.status}`,
          category,
          response.status,
          errorBody
        )
      }

      const contentType = response.headers.get('content-type')
      if (contentType && contentType.includes('application/json')) {
        return (await response.json()) as T
      }
      return (await response.text()) as unknown as T
    } catch (err: unknown) {
      if (err instanceof ApiError) throw err
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new ApiError('Request timed out', 'NETWORK')
      }
      throw new ApiError(err instanceof Error ? err.message : 'Network error', 'NETWORK', undefined, err)
    } finally {
      clearTimeout(timeoutId)
    }
  }

  public get<T = unknown>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' })
  }

  public post<T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    })
  }
}

export const httpClient = new HttpClient()
