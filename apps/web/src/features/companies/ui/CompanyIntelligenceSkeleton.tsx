import React from 'react'
import { Skeleton } from '@/shared/ui'

export const CompanyIntelligenceSkeleton: React.FC = () => {
  return (
    <div
      data-testid="company-intelligence-skeleton"
      className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton variant="rounded" className="h-4 w-48" />
          <Skeleton variant="rounded" className="h-8 w-80" />
        </div>
        <Skeleton variant="rounded" className="h-9 w-36 rounded-full" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between h-24"
          >
            <Skeleton variant="rounded" className="h-3.5 w-24" />
            <Skeleton variant="rounded" className="h-7 w-20" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <Skeleton variant="rounded" className="h-5 w-40" />
            <Skeleton variant="rounded" className="h-24 w-full" />
            <Skeleton variant="rounded" className="h-40 w-full" />
          </div>
        </div>

        <div className="xl:col-span-4 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <Skeleton variant="rounded" className="h-5 w-36" />
            <Skeleton variant="rounded" className="h-20 w-full" />
            <Skeleton variant="rounded" className="h-10 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
