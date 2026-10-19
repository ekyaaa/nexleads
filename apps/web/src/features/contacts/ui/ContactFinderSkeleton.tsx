import React from 'react'
import { Skeleton } from '@/shared/ui'

export const ContactFinderSkeleton: React.FC = () => {
  return (
    <div
      data-testid="contact-finder-skeleton"
      className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton variant="rounded" className="h-7 w-56" />
          <Skeleton variant="rounded" className="h-4 w-88" />
        </div>
        <Skeleton variant="rounded" className="h-9 w-36 rounded-full" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 flex flex-col gap-4">
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <Skeleton variant="rounded" className="h-9 w-64 rounded-full" />
              <Skeleton variant="rounded" className="h-9 w-36 rounded-full" />
            </div>

            <div className="divide-y divide-stone-100">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Skeleton variant="circular" className="w-9 h-9" />
                    <div className="flex flex-col gap-1.5">
                      <Skeleton variant="rounded" className="h-4 w-40" />
                      <Skeleton variant="rounded" className="h-3 w-28" />
                    </div>
                  </div>
                  <Skeleton variant="rounded" className="h-6 w-24 rounded-full" />
                  <Skeleton variant="rounded" className="h-6 w-28 rounded-full" />
                  <Skeleton variant="rounded" className="h-8 w-28 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <Skeleton variant="rounded" className="h-5 w-36" />
            <Skeleton variant="rounded" className="h-24 w-full" />
            <Skeleton variant="rounded" className="h-10 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
