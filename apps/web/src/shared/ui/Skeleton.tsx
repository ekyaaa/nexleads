import React from 'react'

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
  variant?: 'rounded' | 'circular' | 'rectangular'
}

/**
 * Shared Skeleton Loading Primitive
 * Shimmering placeholder with Venturo-compliant subtle pulse animation.
 * Replaces generic circular spinners across content areas.
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  variant = 'rounded',
  ...props
}) => {
  const variantClasses = {
    rounded: 'rounded-xl',
    circular: 'rounded-full',
    rectangular: 'rounded-none',
  }[variant]

  return (
    <div
      aria-hidden="true"
      data-testid="skeleton-pulse"
      className={`animate-pulse bg-stone-200/70 select-none ${variantClasses} ${className}`}
      {...props}
    />
  )
}
