import React from 'react'
import { Pencil, Trash2, Calendar } from 'lucide-react'
import { ActionButton } from '@/shared/ui'
import type { Product } from '../model/product.types'
import { formatProductTimestamp } from '../model/product.rules'

export interface ProductDetailPanelProps {
  product: Product
  onEdit: (product: Product) => void
  onRequestDelete: (product: Product) => void
}

export const ProductDetailPanel: React.FC<ProductDetailPanelProps> = ({
  product,
  onEdit,
  onRequestDelete,
}) => {
  return (
    <article
      aria-label={`Detail produk ${product.name}`}
      data-testid="product-detail-panel"
      className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 lg:p-7 flex flex-col gap-6 min-w-0"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-stone-200">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg sm:text-xl font-bold text-stone-900 tracking-tight break-words">
            {product.name}
          </h2>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-stone-500 shrink-0" aria-hidden="true" />
              <span>Diperbarui: {formatProductTimestamp(product.updatedAt)}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <ActionButton
            variant="outline"
            icon={<Pencil className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => onEdit(product)}
            className="px-3 py-1.5 text-xs font-semibold border-stone-300 text-stone-800 hover:bg-stone-100"
          >
            Edit Produk
          </ActionButton>
          <ActionButton
            variant="outline"
            icon={<Trash2 className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />}
            onClick={() => onRequestDelete(product)}
            className="px-3 py-1.5 text-xs font-semibold border-red-300 text-red-700 hover:bg-red-50 hover:border-red-400"
          >
            Hapus
          </ActionButton>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-stone-600">
          Deskripsi Produk
        </h3>
        <div className="text-sm sm:text-[15px] text-stone-900 leading-relaxed whitespace-pre-line break-words max-w-[68ch]">
          {product.description}
        </div>
      </div>
    </article>
  )
}
