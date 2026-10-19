import React from 'react'

export interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'brand' | 'outline'
  icon?: React.ReactNode
  children: React.ReactNode
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  variant = 'secondary',
  icon,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses =
    'inline-flex flex-row items-center justify-center gap-2 px-4 py-2 text-[12px] font-medium rounded-full transition-all duration-200 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] active:scale-[0.98] whitespace-nowrap'

  const variantClasses = {
    primary:
      'bg-[#1C1F26] text-white hover:bg-[#121417] shadow-xs active:bg-black disabled:opacity-50 cursor-pointer',
    secondary:
      'bg-stone-100 text-stone-700 hover:bg-stone-200/80 border border-stone-200/60 active:bg-stone-200 disabled:opacity-50 cursor-pointer',
    brand:
      'bg-[#009BAD] text-white hover:bg-[#007B8A] shadow-xs active:bg-[#00636F] disabled:opacity-50 cursor-pointer',
    outline:
      'bg-transparent text-stone-700 border border-stone-200 hover:bg-stone-50 disabled:opacity-50 cursor-pointer',
  }[variant]

  return (
    <button
      type="button"
      className={`${baseClasses} ${variantClasses} ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="inline-flex shrink-0 items-center justify-center">{icon}</span>}
      <span className="inline-flex flex-row items-center gap-1.5">{children}</span>
    </button>
  )
}
