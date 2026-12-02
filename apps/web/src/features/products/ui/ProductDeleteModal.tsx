import React, { useState } from 'react'
import { ActionButton, ModalDialog } from '@/shared/ui'
import type { Product } from '../model/product.types'

export interface ProductDeleteModalProps {
  product: Product | null
  onClose: () => void
  onConfirmDelete: (product: Product) => Promise<void>
}

export const ProductDeleteModal: React.FC<ProductDeleteModalProps> = ({
  product,
  onClose,
  onConfirmDelete,
}) => {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleConfirm = async () => {
    if (!product) return
    setIsDeleting(true)
    try {
      await onConfirmDelete(product)
      onClose()
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <ModalDialog
      isOpen={Boolean(product)}
      onClose={onClose}
      title="Hapus Produk"
      description="Tindakan ini akan menghapus produk dari katalog lokal."
      size="sm"
      disableBackdropClose={isDeleting}
      footer={
        <>
          <ActionButton
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
            className="min-h-[44px] px-4 text-sm font-semibold border-stone-400 text-stone-800 hover:bg-stone-100"
          >
            Batal
          </ActionButton>
          <ActionButton
            variant="primary"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="min-h-[44px] px-5 text-sm font-semibold bg-red-700 hover:bg-red-800 active:bg-red-900"
          >
            {isDeleting ? 'Menghapus...' : 'Hapus Produk'}
          </ActionButton>
        </>
      }
    >
      <p className="text-sm text-stone-700 leading-relaxed">
        Yakin ingin menghapus produk{' '}
        <strong className="font-bold text-stone-900 break-words">
          {product?.name}
        </strong>
        ? Nama dan deskripsinya tidak akan muncul lagi di daftar produk.
      </p>
    </ModalDialog>
  )
}
