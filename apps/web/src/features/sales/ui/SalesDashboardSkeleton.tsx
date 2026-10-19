import React from 'react'
import { Skeleton } from '@/shared/ui'

export const SalesDashboardSkeleton: React.FC = () => {
  return (
    <div
      data-testid="sales-dashboard-skeleton"
      className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton variant="rounded" className="h-7 w-60" />
          <Skeleton variant="rounded" className="h-4 w-88" />
        </div>
        <div className="flex gap-2">
          <Skeleton variant="rounded" className="h-9 w-28 rounded-full" />
          <Skeleton variant="rounded" className="h-9 w-28 rounded-full" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between h-24"
          >
            <Skeleton variant="rounded" className="h-3.5 w-24" />
            <Skeleton variant="rounded" className="h-7 w-16" />
          </div>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
        <Skeleton variant="rounded" className="h-5 w-44" />
        <Skeleton variant="rounded" className="h-40 w-full rounded-xl" />
      </div>
    </div>
  )
}
