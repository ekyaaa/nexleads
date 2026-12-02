import React from 'react'
import type { Product } from '../model/product.types'

export interface ProductListPanelProps {
  products: Product[]
  selectedProductId: string | null
  onSelectProduct: (productId: string) => void
}

export const ProductListPanel: React.FC<ProductListPanelProps> = ({
  products,
  selectedProductId,
  onSelectProduct,
}) => {
  return (
    <section
      aria-label="Daftar produk tersimpan"
      className="rounded-2xl border border-stone-200 bg-white overflow-hidden min-w-0"
    >
      <ul
        className="divide-y divide-stone-100 max-h-[540px] overflow-y-auto"
        data-testid="product-list"
      >
        {products.map((product) => {
          const isSelected = product.id === selectedProductId
          return (
            <li key={product.id}>
              <button
                type="button"
                onClick={() => onSelectProduct(product.id)}
                aria-current={isSelected ? 'true' : undefined}
                data-testid={`product-item-${product.id}`}
                className={[
                  'w-full min-h-[60px] text-left px-4 py-3.5 transition-colors flex flex-col gap-1.5',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#009BAD]',
                  isSelected
                    ? 'bg-[#E0F4F6]/65 text-stone-900'
                    : 'bg-white text-stone-900 hover:bg-stone-50 active:bg-stone-100/70',
                ].join(' ')}
              >
                <div className="flex items-start justify-between gap-2 w-full min-w-0">
                  <span
                    className={[
                      'text-sm leading-snug break-words min-w-0',
                      isSelected
                        ? 'font-bold text-[#00636F]'
                        : 'font-semibold text-stone-900',
                    ].join(' ')}
                  >
                    {product.name}
                  </span>
                </div>

                <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed break-words">
                  {product.description}
                </p>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
