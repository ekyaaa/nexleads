import React from 'react'

export type IconButtonVariant = 'default' | 'subtle' | 'brand' | 'running'

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isActive?: boolean
  label?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
  variant?: IconButtonVariant
}

export const IconButton: React.FC<IconButtonProps> = ({
  isActive = false,
  label,
  children,
  size = 'md',
  variant = 'default',
  className = '',
  disabled,
  ...props
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-11 h-11 text-base',
  }[size]

  const variantClasses = (() => {
    if (disabled) {
      return 'bg-stone-100 text-stone-500 border border-stone-200 opacity-75 cursor-not-allowed'
    }
    switch (variant) {
      case 'subtle':
        return 'bg-stone-100 text-stone-700 border border-stone-200/80 hover:bg-stone-200 hover:text-stone-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]'
      case 'brand':
        return 'bg-[#E0F4F6] text-[#00636F] border border-[#009BAD]/40 hover:bg-[#007B8A] hover:text-white hover:border-[#007B8A] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]'
      case 'running':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]'
      case 'default':
      default:
        return isActive
          ? 'bg-[#242929] text-white shadow-sm ring-2 ring-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]'
          : 'text-[#68736F] hover:text-[#242929] hover:bg-white/80 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]'
    }
  })()

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      className={`relative inline-flex items-center justify-center rounded-full transition-all duration-200 select-none ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
