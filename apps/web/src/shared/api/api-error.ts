export type ErrorCategory = 'NETWORK' | 'VALIDATION' | 'UNAUTHORIZED' | 'SERVER' | 'UNKNOWN'

export class ApiError extends Error {
  public readonly category: ErrorCategory
  public readonly status?: number
  public readonly details?: unknown

  constructor(message: string, category: ErrorCategory = 'UNKNOWN', status?: number, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.category = category
    this.status = status
    this.details = details
    Object.setPrototypeOf(this, ApiError.prototype)
  }

  public static fromError(err: unknown): ApiError {
    if (err instanceof ApiError) return err
    if (err instanceof Error) {
      return new ApiError(err.message, 'UNKNOWN', undefined, err)
    }
    return new ApiError(String(err || 'An unknown error occurred'), 'UNKNOWN')
  }
}
