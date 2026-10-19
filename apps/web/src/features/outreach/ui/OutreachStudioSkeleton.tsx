import React from 'react'
import { Skeleton } from '@/shared/ui'

export const OutreachStudioSkeleton: React.FC = () => {
  return (
    <div
      data-testid="outreach-studio-skeleton"
      className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton variant="rounded" className="h-7 w-60" />
          <Skeleton variant="rounded" className="h-4 w-96" />
        </div>
        <Skeleton variant="rounded" className="h-9 w-36 rounded-full" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <Skeleton variant="rounded" className="h-5 w-44" />
            <Skeleton variant="rounded" className="h-32 w-full" />
            <div className="flex justify-between items-center">
              <Skeleton variant="rounded" className="h-8 w-28 rounded-full" />
              <Skeleton variant="rounded" className="h-9 w-36 rounded-full" />
            </div>
          </div>
        </div>

        <div className="xl:col-span-5 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <Skeleton variant="rounded" className="h-5 w-36" />
            <Skeleton variant="rounded" className="h-64 w-full rounded-2xl" />
            <Skeleton variant="rounded" className="h-10 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
