import React from 'react'
import { Skeleton } from '@/shared/ui'

export const LeadExplorerSkeleton: React.FC = () => {
  return (
    <div
      data-testid="explorer-skeleton"
      className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton variant="rounded" className="h-7 w-60" />
          <Skeleton variant="rounded" className="h-4 w-80" />
        </div>
        <Skeleton variant="rounded" className="h-9 w-40 rounded-full" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between h-20"
          >
            <Skeleton variant="rounded" className="h-3 w-20" />
            <Skeleton variant="rounded" className="h-6 w-14" />
          </div>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <Skeleton variant="rounded" className="h-9 w-72 rounded-full" />
          <div className="flex gap-2">
            <Skeleton variant="rounded" className="h-9 w-28 rounded-full" />
            <Skeleton variant="rounded" className="h-9 w-28 rounded-full" />
          </div>
        </div>

        <div className="divide-y divide-stone-100">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Skeleton variant="circular" className="w-8 h-8" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton variant="rounded" className="h-4 w-44" />
                  <Skeleton variant="rounded" className="h-3 w-28" />
                </div>
              </div>
              <Skeleton variant="rounded" className="h-6 w-20 rounded-full" />
              <Skeleton variant="rounded" className="h-6 w-24 rounded-full" />
              <Skeleton variant="rounded" className="h-6 w-20 rounded-full" />
              <Skeleton variant="rounded" className="h-8 w-24 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
