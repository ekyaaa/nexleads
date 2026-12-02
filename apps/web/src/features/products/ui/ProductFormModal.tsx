import React, { useState } from 'react'
import { ActionButton, ModalDialog, TextAreaField, TextField } from '@/shared/ui'
import {
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
} from '../api/product.contracts'
import {
  hasDuplicateProductName,
  validateProductInput,
} from '../model/product.rules'
import type {
  Product,
  ProductFormValues,
  ProductValidationErrors,
} from '../model/product.types'

export interface ProductFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  initialProduct?: Product | null
  existingProducts: Product[]
  onClose: () => void
  onSubmit: (values: ProductFormValues) => Promise<void>
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  mode,
  initialProduct,
  existingProducts,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState(
    mode === 'edit' && initialProduct ? initialProduct.name : ''
  )
  const [description, setDescription] = useState(
    mode === 'edit' && initialProduct ? initialProduct.description : ''
  )
  const [errors, setErrors] = useState<ProductValidationErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isDuplicateName = hasDuplicateProductName(
    existingProducts,
    name,
    mode === 'edit' ? initialProduct?.id : undefined
  )

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validation = validateProductInput({ name, description })
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    setErrors({})
    setSubmitError(null)
    setIsSubmitting(true)

    try {
      await onSubmit({ name: name.trim(), description: description.trim() })
      onClose()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Gagal menyimpan produk. Coba lagi.'
      setSubmitError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const formId = 'product-crud-form'
  const modalTitle = mode === 'create' ? 'Tambah Produk Baru' : 'Edit Produk'
  const modalDescription =
    mode === 'create'
      ? 'Masukkan nama dan deskripsi produk untuk disimpan ke katalog.'
      : 'Perbarui nama atau deskripsi produk yang tersimpan.'

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={modalTitle}
      description={modalDescription}
      size="md"
      disableBackdropClose={isSubmitting}
      footer={
        <>
          <ActionButton
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="min-h-[44px] px-4 text-sm font-semibold border-stone-400 text-stone-800 hover:bg-stone-100"
          >
            Batal
          </ActionButton>
          <ActionButton
            type="submit"
            form={formId}
            variant="primary"
            disabled={isSubmitting}
            className="min-h-[44px] px-5 text-sm font-semibold"
          >
            {isSubmitting
              ? 'Menyimpan...'
              : mode === 'create'
              ? 'Simpan Produk'
              : 'Simpan Perubahan'}
          </ActionButton>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={handleFormSubmit}
        noValidate
        className="flex flex-col gap-5"
      >
        <TextField
          label="Nama Produk"
          name="productName"
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            if (errors.name) {
              setErrors((prev) => ({ ...prev, name: undefined }))
            }
          }}
          placeholder="Contoh: Sistem Pemantauan Produksi"
          maxLength={PRODUCT_NAME_MAX_LENGTH}
          showCharCount
          required
          error={errors.name}
          helperText={
            isDuplicateName
              ? 'Catatan: sudah ada produk lain dengan nama yang sama di katalog.'
              : 'Gunakan nama yang mudah dikenali tim sales saat menyiapkan penawaran.'
          }
        />

        <TextAreaField
          label="Deskripsi Produk"
          name="productDescription"
          value={description}
          onChange={(event) => {
            setDescription(event.target.value)
            if (errors.description) {
              setErrors((prev) => ({ ...prev, description: undefined }))
            }
          }}
          placeholder="Tuliskan fungsi utama produk, manfaat bagi pelanggan, dan ruang lingkup penerapannya."
          rows={6}
          maxLength={PRODUCT_DESCRIPTION_MAX_LENGTH}
          showCharCount
          required
          error={errors.description}
          helperText="Tulis deskripsi ringkas atau beberapa paragraf sesuai kebutuhan produk."
        />

        {submitError && (
          <div
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
          >
            {submitError}
          </div>
        )}
      </form>
    </ModalDialog>
  )
}
