import React, { useId } from 'react'
import { AlertCircle } from 'lucide-react'

export interface TextAreaFieldProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  id?: string
  label: string
  helperText?: string
  error?: string
  showCharCount?: boolean
  containerClassName?: string
}

export const TextAreaField = React.forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(
  (
    {
      id,
      label,
      helperText,
      error,
      showCharCount = false,
      maxLength,
      value,
      required,
      disabled,
      rows = 5,
      className = '',
      containerClassName = '',
      ...props
    },
    ref
  ) => {
    const generatedId = useId()
    const textareaId = id ?? generatedId
    const errorId = `${textareaId}-error`
    const helperId = `${textareaId}-helper`
    const currentLength = typeof value === 'string' ? value.length : 0

    const describedBy = [
      error ? errorId : null,
      helperText ? helperId : null,
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`}>
        <div className="flex items-baseline justify-between gap-2">
          <label
            htmlFor={textareaId}
            className="text-sm font-semibold text-stone-900 select-none"
          >
            {label}
            {required && (
              <span className="text-red-700 ml-1" aria-hidden="true">
                *
              </span>
            )}
          </label>

          {showCharCount && typeof maxLength === 'number' && (
            <span
              className="text-xs font-medium text-stone-600 tabular-nums"
              aria-live="polite"
            >
              {currentLength}/{maxLength}
            </span>
          )}
        </div>

        <textarea
          ref={ref}
          id={textareaId}
          value={value}
          rows={rows}
          maxLength={maxLength}
          required={required}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={[
            'w-full min-h-[120px] rounded-xl bg-white px-3.5 py-3 text-sm text-stone-900 leading-relaxed',
            'placeholder:text-stone-500 transition-colors resize-y',
            'border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] focus-visible:ring-offset-1',
            error
              ? 'border-red-700 focus-visible:border-red-700 bg-red-50/30'
              : 'border-stone-500 hover:border-stone-700 focus-visible:border-[#007B8A]',
            disabled ? 'bg-stone-100 text-stone-500 cursor-not-allowed' : '',
            className,
          ].join(' ')}
          {...props}
        />

        {error && (
          <p
            id={errorId}
            role="alert"
            className="flex items-start gap-1.5 text-xs font-medium text-red-700"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        {helperText && !error && (
          <p id={helperId} className="text-xs text-stone-600 leading-relaxed">
            {helperText}
          </p>
        )}
      </div>
    )
  }
)

TextAreaField.displayName = 'TextAreaField'
