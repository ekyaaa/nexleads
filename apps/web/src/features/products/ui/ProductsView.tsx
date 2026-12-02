import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { AlertCircle, Package, Plus, RotateCcw, Search } from 'lucide-react'
import { ActionButton, TextField, usePageHeader } from '@/shared/ui'
import {
  clearProductsStorage,
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from '../api/product.api'
import {
  filterProducts,
  resolveSelectedProductId,
  sortProducts,
} from '../model/product.rules'
import type {
  Product,
  ProductFormValues,
  ProductSortOrder,
} from '../model/product.types'
import { ProductDetailPanel } from './ProductDetailPanel'
import { ProductDeleteModal } from './ProductDeleteModal'
import { ProductFormModal } from './ProductFormModal'
import { ProductListPanel } from './ProductListPanel'
import { ProductsSkeleton } from './ProductsSkeleton'

export const ProductsView: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState<string>('')
  const [sortOrder, setSortOrder] = useState<ProductSortOrder>('updated_desc')
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)

  const [formModalState, setFormModalState] = useState<{
    isOpen: boolean
    mode: 'create' | 'edit'
    target: Product | null
  }>({
    isOpen: false,
    mode: 'create',
    target: null,
  })
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)

  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)
  const sortSelectId = useId()

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev))
      toastTimerRef.current = null
    }, 3500)
  }, [])

  const loadProducts = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const loaded = await fetchProducts()
      setProducts(loaded)
      setSelectedProductId((prev) => resolveSelectedProductId(loaded, prev))
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Gagal memuat daftar produk dari penyimpanan lokal.'
      setLoadError(message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let isMounted = true
    fetchProducts()
      .then((loaded) => {
        if (!isMounted) return
        setProducts(loaded)
        setSelectedProductId((prev) => resolveSelectedProductId(loaded, prev))
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (!isMounted) return
        const message =
          error instanceof Error
            ? error.message
            : 'Gagal memuat daftar produk dari penyimpanan lokal.'
        setLoadError(message)
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const openCreateModal = useCallback(() => {
    setFormModalState({
      isOpen: true,
      mode: 'create',
      target: null,
    })
  }, [])

  const openEditModal = useCallback((product: Product) => {
    setFormModalState({
      isOpen: true,
      mode: 'edit',
      target: product,
    })
  }, [])

  const closeFormModal = useCallback(() => {
    setFormModalState((prev) => ({ ...prev, isOpen: false }))
  }, [])

  const headerActions = useMemo(
    () => (
      <ActionButton
        variant="primary"
        icon={<Plus className="w-3.5 h-3.5" aria-hidden="true" />}
        onClick={openCreateModal}
        className="px-4 py-2 text-xs font-semibold"
      >
        Tambah Produk
      </ActionButton>
    ),
    [openCreateModal]
  )

  usePageHeader({
    category: 'Product Catalog',
    title: 'Katalog Produk',
    subtitle:
      'Simpan nama dan deskripsi produk sebagai acuan penawaran tim sales.',
    actions: headerActions,
  })

  const visibleProducts = useMemo(() => {
    const filtered = filterProducts(products, searchQuery)
    return sortProducts(filtered, sortOrder)
  }, [products, searchQuery, sortOrder])

  const effectiveSelectedId = useMemo(
    () => resolveSelectedProductId(visibleProducts, selectedProductId),
    [visibleProducts, selectedProductId]
  )

  const selectedProduct = useMemo(
    () =>
      visibleProducts.find((item) => item.id === effectiveSelectedId) ?? null,
    [visibleProducts, effectiveSelectedId]
  )

  const handleSaveProduct = async (values: ProductFormValues) => {
    if (formModalState.mode === 'create') {
      const { product, products: nextList } = await createProduct(values)
      setProducts(nextList)
      setSearchQuery('')
      setSelectedProductId(product.id)
      showToast(`Produk "${product.name}" berhasil ditambahkan.`)
      return
    }

    if (formModalState.target) {
      const { product, products: nextList } = await updateProduct(
        formModalState.target.id,
        values
      )
      setProducts(nextList)
      setSelectedProductId(product.id)
      showToast(`Produk "${product.name}" berhasil diperbarui.`)
    }
  }

  const handleConfirmDelete = async (product: Product) => {
    const nextList = await deleteProduct(product.id)
    setProducts(nextList)
    setSelectedProductId((prev) =>
      resolveSelectedProductId(nextList, prev === product.id ? null : prev)
    )
    showToast(`Produk "${product.name}" berhasil dihapus.`)
  }

  const handleResetStorage = async () => {
    setLoadError(null)
    const cleared = await clearProductsStorage()
    setProducts(cleared)
    setSelectedProductId(null)
    showToast('Penyimpanan katalog berhasil direset.')
  }

  return (
    <div className="w-full flex flex-col gap-5 max-w-[1600px] mx-auto pb-8 min-w-0">
      {isLoading ? (
        <ProductsSkeleton />
      ) : loadError ? (
        <section
          role="alert"
          data-testid="products-error-state"
          className="rounded-2xl border border-red-300 bg-red-50/70 p-6 flex flex-col items-start gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-5 h-5 text-red-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <h2 className="text-base font-bold text-red-900">
                Gagal memuat katalog produk
              </h2>
              <p className="text-sm text-red-800 leading-relaxed">{loadError}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ActionButton
              variant="primary"
              onClick={() => void loadProducts()}
              className="min-h-[44px] px-4 text-sm font-semibold"
            >
              Muat Ulang Data
            </ActionButton>
            <ActionButton
              variant="outline"
              icon={<RotateCcw className="w-4 h-4" aria-hidden="true" />}
              onClick={() => void handleResetStorage()}
              className="min-h-[44px] px-4 text-sm font-semibold border-red-300 text-red-800 hover:bg-red-100/70"
            >
              Reset Penyimpanan
            </ActionButton>
          </div>
        </section>
      ) : products.length === 0 ? (
        <section
          data-testid="products-empty-state"
          className="rounded-2xl border border-stone-200 bg-stone-50/60 px-6 py-12 flex flex-col items-center text-center gap-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#E0F4F6] text-[#00636F] flex items-center justify-center">
            <Package className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="max-w-md flex flex-col gap-1.5">
            <h2 className="text-lg font-bold text-stone-900">
              Belum ada produk tersimpan
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Tambahkan nama dan deskripsi produk agar tim sales punya rujukan informasi yang konsisten.
            </p>
          </div>
          <ActionButton
            variant="primary"
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
            onClick={openCreateModal}
            className="min-h-[44px] px-5 text-sm font-semibold mt-1"
          >
            Tambah Produk Pertama
          </ActionButton>
        </section>
      ) : (
        <>
          <section
            aria-label="Pencarian dan pengurutan produk"
            className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 flex flex-col sm:flex-row sm:items-end justify-between gap-3.5"
          >
            <div className="w-full sm:max-w-md">
              <TextField
                label="Cari Produk"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Cari nama atau deskripsi produk..."
                leadingIcon={<Search className="w-4 h-4" aria-hidden="true" />}
              />
            </div>

            <div className="flex flex-col gap-1.5 w-full sm:w-52 shrink-0">
              <label
                htmlFor={sortSelectId}
                className="text-sm font-semibold text-stone-900 select-none"
              >
                Urutkan
              </label>
              <select
                id={sortSelectId}
                value={sortOrder}
                onChange={(event) =>
                  setSortOrder(event.target.value as ProductSortOrder)
                }
                className="w-full h-9 rounded-xl bg-white px-3 text-xs font-medium text-stone-800 border border-stone-300 hover:border-stone-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] focus-visible:border-[#007B8A]"
              >
                <option value="updated_desc">Terbaru diperbarui</option>
                <option value="name_asc">Nama A ke Z</option>
                <option value="name_desc">Nama Z ke A</option>
              </select>
            </div>
          </section>

          {visibleProducts.length === 0 ? (
            <section
              data-testid="products-search-empty"
              className="rounded-2xl border border-stone-200 bg-white px-6 py-10 flex flex-col items-center text-center gap-3.5"
            >
              <h2 className="text-base font-bold text-stone-900">
                Produk tidak ditemukan
              </h2>
              <p className="text-sm text-stone-600 max-w-md leading-relaxed">
                Tidak ada produk yang cocok dengan kata kunci{' '}
                <strong className="font-semibold text-stone-900">
                  &ldquo;{searchQuery.trim()}&rdquo;
                </strong>
                .
              </p>
              <ActionButton
                variant="outline"
                onClick={() => setSearchQuery('')}
                className="px-3.5 py-1.5 text-xs font-semibold border-stone-300 text-stone-800 hover:bg-stone-100"
              >
                Reset Pencarian
              </ActionButton>
            </section>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-[260px_minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)] gap-5 items-start min-w-0">
              <ProductListPanel
                products={visibleProducts}
                selectedProductId={effectiveSelectedId}
                onSelectProduct={setSelectedProductId}
              />

              {selectedProduct && (
                <ProductDetailPanel
                  product={selectedProduct}
                  onEdit={openEditModal}
                  onRequestDelete={setDeleteTarget}
                />
              )}
            </div>
          )}
        </>
      )}

      <ProductFormModal
        key={
          formModalState.isOpen
            ? `${formModalState.mode}-${formModalState.target?.id ?? 'new'}`
            : 'closed'
        }
        isOpen={formModalState.isOpen}
        mode={formModalState.mode}
        initialProduct={formModalState.target}
        existingProducts={products}
        onClose={closeFormModal}
        onSubmit={handleSaveProduct}
      />

      <ProductDeleteModal
        product={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirmDelete={handleConfirmDelete}
      />

      {toastMessage && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 bg-[#181A20] text-white text-xs font-medium rounded-full shadow-lg border border-white/10"
        >
          {toastMessage}
        </aside>
      )}
    </div>
  )
}
