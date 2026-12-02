import React from 'react'
import { Skeleton } from '@/shared/ui'

export const SettingsSkeleton: React.FC = () => {
  return (
    <div
      className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-8 min-w-0"
      aria-label="Memuat pengaturan integrasi"
    >
      <div className="p-5 rounded-2xl bg-white border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-52" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-10 w-40 rounded-full" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className={`p-6 rounded-2xl bg-white border border-stone-200 flex flex-col gap-4 ${
              index === 2 ? 'md:col-span-2 xl:col-span-1' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-10 w-36 rounded-full mt-2" />
          </div>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-white border border-stone-200 flex flex-col gap-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <Skeleton className="h-11 w-32 rounded-full" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 flex flex-wrap gap-2">
            {Array.from({ length: 7 }).map((_, idx) => (
              <Skeleton key={idx} className="h-11 w-11 rounded-xl" />
            ))}
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  )
}
