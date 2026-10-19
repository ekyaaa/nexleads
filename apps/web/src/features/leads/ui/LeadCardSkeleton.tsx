import React from 'react'
import { Skeleton } from '@/shared/ui'

/**
 * LeadCardSkeleton
 * Pixel-perfect geometric match for LeadCard to ensure 0 Cumulative Layout Shift (CLS)
 * during asynchronous data fetching. Strictly replaces circular spinners.
 */
export const LeadCardSkeleton: React.FC = () => {
  return (
    <article
      data-testid="lead-card-skeleton"
      aria-label="Loading lead details"
      className="flex flex-col justify-between p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs"
    >
      {/* 1. Header: Logo & Badge */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <Skeleton variant="circular" className="w-7 h-7 shrink-0" />
          <Skeleton variant="rounded" className="h-4 w-28 rounded-md" />
        </div>
        <Skeleton variant="rounded" className="h-6 w-20 rounded-full" />
      </div>

      {/* 2. Metadata Blocks: Dual Inset Boxes */}
      <div className="grid grid-cols-2 gap-2.5 mb-3.5">
        <div className="bg-stone-50 border border-stone-100 px-3.5 py-2.5 rounded-xl flex flex-col justify-center">
          <Skeleton variant="rounded" className="h-3 w-12 rounded mb-1.5" />
          <Skeleton variant="rounded" className="h-4 w-20 rounded" />
        </div>
        <div className="bg-stone-50 border border-stone-100 px-3.5 py-2.5 rounded-xl flex flex-col justify-center">
          <Skeleton variant="rounded" className="h-3 w-16 rounded mb-1.5" />
          <Skeleton variant="rounded" className="h-4 w-24 rounded" />
        </div>
      </div>

      {/* 3. Description Body */}
      <div className="mb-4">
        <Skeleton variant="rounded" className="h-4 w-3/4 rounded mb-2" />
        <Skeleton variant="rounded" className="h-3.5 w-full rounded mb-1.5" />
        <Skeleton variant="rounded" className="h-3.5 w-4/5 rounded" />
      </div>

      {/* 4. Footer: Action Buttons */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-stone-100">
        <Skeleton variant="rounded" className="h-7 w-24 rounded-full" />
        <Skeleton variant="rounded" className="h-7 w-20 rounded-full" />
      </div>
    </article>
  )
}
