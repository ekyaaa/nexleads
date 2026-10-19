import React from 'react'

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isActive?: boolean
  label?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
}

export const IconButton: React.FC<IconButtonProps> = ({
  isActive = false,
  label,
  children,
  size = 'md',
  className = '',
  ...props
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-11 h-11 text-base',
  }[size]

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={`relative inline-flex items-center justify-center rounded-full transition-all duration-200 select-none ${sizeClasses} ${
        isActive
          ? 'bg-[#242929] text-white shadow-sm ring-2 ring-black/5'
          : 'text-[#68736F] hover:text-[#242929] hover:bg-white/80 active:scale-95'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
