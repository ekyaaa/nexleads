import type {
  Product,
  ProductFormValues,
  ProductSortOrder,
  ProductValidationResult,
} from './product.types'
import {
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
} from '../api/product.contracts'

export function validateProductInput(
  values: ProductFormValues
): ProductValidationResult {
  const errors: ProductValidationResult['errors'] = {}
  const trimmedName = values.name.trim()
  const trimmedDescription = values.description.trim()

  if (!trimmedName) {
    errors.name = 'Nama produk wajib diisi.'
  } else if (trimmedName.length > PRODUCT_NAME_MAX_LENGTH) {
    errors.name = `Nama produk maksimal ${PRODUCT_NAME_MAX_LENGTH} karakter.`
  }

  if (!trimmedDescription) {
    errors.description = 'Deskripsi produk wajib diisi.'
  } else if (trimmedDescription.length > PRODUCT_DESCRIPTION_MAX_LENGTH) {
    errors.description = `Deskripsi produk maksimal ${PRODUCT_DESCRIPTION_MAX_LENGTH} karakter.`
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function hasDuplicateProductName(
  products: Product[],
  name: string,
  excludeProductId?: string
): boolean {
  const normalized = name.trim().toLowerCase()
  if (!normalized) return false

  return products.some(
    (item) =>
      item.id !== excludeProductId &&
      item.name.trim().toLowerCase() === normalized
  )
}

export function filterProducts(products: Product[], query: string): Product[] {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return products

  return products.filter(
    (product) =>
      product.name.toLowerCase().includes(normalized) ||
      product.description.toLowerCase().includes(normalized)
  )
}

export function sortProducts(
  products: Product[],
  order: ProductSortOrder
): Product[] {
  const copy = [...products]

  switch (order) {
    case 'name_asc':
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'id'))
    case 'name_desc':
      return copy.sort((a, b) => b.name.localeCompare(a.name, 'id'))
    case 'updated_desc':
    default:
      return copy.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )
  }
}

export function createProductRecord(
  values: ProductFormValues,
  id: string,
  nowIso: string
): Product {
  return {
    id,
    name: values.name.trim(),
    description: values.description.trim(),
    createdAt: nowIso,
    updatedAt: nowIso,
  }
}

export function applyProductUpdate(
  products: Product[],
  productId: string,
  values: ProductFormValues,
  nowIso: string
): Product[] {
  return products.map((product) =>
    product.id === productId
      ? {
          ...product,
          name: values.name.trim(),
          description: values.description.trim(),
          updatedAt: nowIso,
        }
      : product
  )
}

export function removeProductById(
  products: Product[],
  productId: string
): Product[] {
  return products.filter((product) => product.id !== productId)
}

export function resolveSelectedProductId(
  visibleProducts: Product[],
  currentSelectedId: string | null
): string | null {
  if (visibleProducts.length === 0) return null
  if (
    currentSelectedId &&
    visibleProducts.some((product) => product.id === currentSelectedId)
  ) {
    return currentSelectedId
  }
  return visibleProducts[0].id
}

export function formatProductTimestamp(isoString: string): string {
  const parsed = new Date(isoString)
  if (Number.isNaN(parsed.getTime())) return isoString

  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
