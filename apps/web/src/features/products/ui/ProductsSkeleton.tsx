import React from 'react'
import { Skeleton } from '@/shared/ui'

export const ProductsSkeleton: React.FC = () => {
  return (
    <div
      className="w-full flex flex-col gap-5"
      aria-busy="true"
      aria-live="polite"
      data-testid="products-skeleton"
    >
      <span className="sr-only">Memuat katalog produk...</span>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 p-4 rounded-2xl border border-stone-200 bg-stone-50/70">
        <div className="w-full sm:max-w-sm flex flex-col gap-2">
          <Skeleton variant="rounded" className="h-4 w-24 rounded-md" />
          <Skeleton variant="rounded" className="h-11 w-full rounded-xl" />
        </div>
        <div className="w-full sm:w-48 flex flex-col gap-2">
          <Skeleton variant="rounded" className="h-4 w-20 rounded-md" />
          <Skeleton variant="rounded" className="h-11 w-full rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[260px_minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)] gap-5 items-start">
        <div className="rounded-2xl border border-stone-200 bg-white p-3 flex flex-col gap-2.5">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={`product-row-skeleton-${index}`}
              className="p-3.5 rounded-xl border border-stone-100 flex flex-col gap-2"
            >
              <Skeleton variant="rounded" className="h-4 w-3/4 rounded-md" />
              <Skeleton variant="rounded" className="h-3 w-full rounded-md" />
              <Skeleton variant="rounded" className="h-3 w-2/3 rounded-md" />
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6 flex flex-col gap-5 min-h-[320px]">
          <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4">
            <div className="flex-1 flex flex-col gap-2">
              <Skeleton variant="rounded" className="h-7 w-2/3 rounded-lg" />
              <Skeleton variant="rounded" className="h-4 w-48 rounded-md" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton variant="rounded" className="h-11 w-24 rounded-full" />
              <Skeleton variant="rounded" className="h-11 w-24 rounded-full" />
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <Skeleton variant="rounded" className="h-4 w-32 rounded-md" />
            <Skeleton variant="rounded" className="h-4 w-full rounded-md" />
            <Skeleton variant="rounded" className="h-4 w-11/12 rounded-md" />
            <Skeleton variant="rounded" className="h-4 w-4/5 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  )
}
