import React from 'react'
import { Flag } from 'lucide-react'

export type PriorityLevel = 'high' | 'medium' | 'low'

export interface StatusBadgeProps {
  priority: PriorityLevel
  label: string
  score?: string
  className?: string
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  priority,
  label,
  score,
  className = '',
}) => {
  const styles = {
    high: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200/60',
      flagColor: '#059669',
    },
    medium: {
      bg: 'bg-[#E0F4F6]',
      text: 'text-[#007B8A]',
      border: 'border-[#009BAD]/25',
      flagColor: '#009BAD',
    },
    low: {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200/60',
      flagColor: '#D97706',
    },
  }[priority]

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${styles.bg} ${styles.text} ${styles.border} transition-colors select-none ${className}`}
    >
      <Flag className="w-3 h-3 stroke-[2.2]" style={{ color: styles.flagColor }} />
      <span>
        {label} {score ? score : ''}
      </span>
    </span>
  )
}
