import {
  productFormInputSchema,
  productListDtoSchema,
  type ProductDto,
} from './product.contracts'
import {
  mapProductDomainToDto,
  mapProductListDtoToDomain,
} from './product.mapper'
import { SEEDED_PRODUCTS } from './product.seed'
import {
  applyProductUpdate,
  createProductRecord,
  removeProductById,
} from '../model/product.rules'
import type { Product, ProductFormValues } from '../model/product.types'

export const PRODUCTS_STORAGE_KEY = 'nexleads_products_v1'

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function writeProductsToStorage(products: Product[]): void {
  const storage = getStorage()
  if (!storage) return
  const dtos: ProductDto[] = products.map(mapProductDomainToDto)
  const validated = productListDtoSchema.parse(dtos)
  storage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(validated))
}

function seedInitialProducts(): Product[] {
  const validatedSeed = productListDtoSchema.parse(SEEDED_PRODUCTS)
  const domainProducts = mapProductListDtoToDomain(validatedSeed)
  writeProductsToStorage(domainProducts)
  return domainProducts
}

function readProductsFromStorage(): Product[] {
  const storage = getStorage()
  if (!storage) return []

  const raw = storage.getItem(PRODUCTS_STORAGE_KEY)
  if (raw === null) {
    return seedInitialProducts()
  }

  let parsedJson: unknown
  try {
    parsedJson = JSON.parse(raw)
  } catch {
    throw new Error('Data produk di penyimpanan lokal rusak dan tidak dapat dibaca.')
  }

  const validated = productListDtoSchema.safeParse(parsedJson)
  if (!validated.success) {
    throw new Error('Format data produk tersimpan tidak sesuai skema.')
  }

  return mapProductListDtoToDomain(validated.data)
}

function generateProductId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `prod-${crypto.randomUUID()}`
  }
  return `prod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export async function fetchProducts(): Promise<Product[]> {
  return readProductsFromStorage()
}

export async function createProduct(
  values: ProductFormValues
): Promise<{ product: Product; products: Product[] }> {
  const validatedInput = productFormInputSchema.parse(values)
  const existing = readProductsFromStorage()
  const nowIso = new Date().toISOString()
  const nextProduct = createProductRecord(
    validatedInput,
    generateProductId(),
    nowIso
  )
  const updatedList = [nextProduct, ...existing]
  writeProductsToStorage(updatedList)
  return { product: nextProduct, products: updatedList }
}

export async function updateProduct(
  productId: string,
  values: ProductFormValues
): Promise<{ product: Product; products: Product[] }> {
  const validatedInput = productFormInputSchema.parse(values)
  const existing = readProductsFromStorage()
  const targetExists = existing.some((item) => item.id === productId)
  if (!targetExists) {
    throw new Error('Produk yang ingin diperbarui tidak ditemukan.')
  }

  const nowIso = new Date().toISOString()
  const updatedList = applyProductUpdate(
    existing,
    productId,
    validatedInput,
    nowIso
  )
  writeProductsToStorage(updatedList)

  const updatedProduct = updatedList.find((item) => item.id === productId)
  if (!updatedProduct) {
    throw new Error('Gagal memuat produk setelah pembaruan.')
  }

  return { product: updatedProduct, products: updatedList }
}

export async function deleteProduct(productId: string): Promise<Product[]> {
  const existing = readProductsFromStorage()
  const updatedList = removeProductById(existing, productId)
  writeProductsToStorage(updatedList)
  return updatedList
}

export async function clearProductsStorage(): Promise<Product[]> {
  writeProductsToStorage([])
  return []
}
