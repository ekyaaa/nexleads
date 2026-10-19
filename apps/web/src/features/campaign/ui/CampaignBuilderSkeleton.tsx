import React from 'react'
import { Skeleton } from '@/shared/ui'

export const CampaignBuilderSkeleton: React.FC = () => {
  return (
    <div
      data-testid="campaign-skeleton"
      className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton variant="rounded" className="h-7 w-64" />
          <Skeleton variant="rounded" className="h-4 w-96" />
        </div>
        <Skeleton variant="rounded" className="h-9 w-32 rounded-full" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <Skeleton variant="rounded" className="h-5 w-40" />
            <Skeleton variant="rounded" className="h-10 w-full" />
            <Skeleton variant="rounded" className="h-20 w-full" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton variant="rounded" className="h-10 w-full" />
              <Skeleton variant="rounded" className="h-10 w-full" />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <Skeleton variant="rounded" className="h-5 w-48" />
            <div className="flex gap-2">
              <Skeleton variant="rounded" className="h-8 w-28 rounded-full" />
              <Skeleton variant="rounded" className="h-8 w-32 rounded-full" />
            </div>
            <Skeleton variant="rounded" className="h-28 w-full" />
          </div>
        </div>

        <div className="xl:col-span-4 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <Skeleton variant="rounded" className="h-5 w-44" />
            <Skeleton variant="rounded" className="h-16 w-full" />
            <Skeleton variant="rounded" className="h-10 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
