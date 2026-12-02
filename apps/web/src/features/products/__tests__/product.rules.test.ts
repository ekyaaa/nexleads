import { describe, it, expect } from 'vitest'
import {
  applyProductUpdate,
  createProductRecord,
  filterProducts,
  hasDuplicateProductName,
  removeProductById,
  resolveSelectedProductId,
  sortProducts,
  validateProductInput,
} from '../model/product.rules'
import type { Product } from '../model/product.types'

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Beta Sensor',
    description: 'Sensor tekanan untuk mesin hidrolik pabrik.',
    createdAt: '2026-10-10T08:00:00.000Z',
    updatedAt: '2026-10-12T08:00:00.000Z',
  },
  {
    id: 'prod-2',
    name: 'Alpha Gateway',
    description: 'Gateway pengumpul data PLC berbasis MQTT.',
    createdAt: '2026-10-11T08:00:00.000Z',
    updatedAt: '2026-10-15T10:00:00.000Z',
  },
]

describe('Product Domain Rules', () => {
  it('validates empty and valid product form values', () => {
    const invalid = validateProductInput({ name: '   ', description: '' })
    expect(invalid.isValid).toBe(false)
    expect(invalid.errors.name).toBeTruthy()
    expect(invalid.errors.description).toBeTruthy()

    const valid = validateProductInput({
      name: 'Kontrol Kualitas Kamera',
      description: 'Inspeksi visual cacat permukaan secara otomatis.',
    })
    expect(valid.isValid).toBe(true)
    expect(valid.errors).toEqual({})
  })

  it('detects duplicate names case-insensitively while honoring excluded id', () => {
    expect(hasDuplicateProductName(SAMPLE_PRODUCTS, '  alpha gateway ')).toBe(true)
    expect(
      hasDuplicateProductName(SAMPLE_PRODUCTS, 'alpha gateway', 'prod-2')
    ).toBe(false)
    expect(hasDuplicateProductName(SAMPLE_PRODUCTS, 'Gamma Unit')).toBe(false)
  })

  it('filters products by name or description', () => {
    expect(filterProducts(SAMPLE_PRODUCTS, '')).toHaveLength(2)
    expect(filterProducts(SAMPLE_PRODUCTS, 'mqtt')).toHaveLength(1)
    expect(filterProducts(SAMPLE_PRODUCTS, 'hidrolik')[0]?.id).toBe('prod-1')
    expect(filterProducts(SAMPLE_PRODUCTS, 'tidak-ada')).toHaveLength(0)
  })

  it('sorts products by updated date or alphabetical order', () => {
    expect(sortProducts(SAMPLE_PRODUCTS, 'updated_desc').map((p) => p.id)).toEqual([
      'prod-2',
      'prod-1',
    ])
    expect(sortProducts(SAMPLE_PRODUCTS, 'name_asc').map((p) => p.id)).toEqual([
      'prod-2',
      'prod-1',
    ])
    expect(sortProducts(SAMPLE_PRODUCTS, 'name_desc').map((p) => p.id)).toEqual([
      'prod-1',
      'prod-2',
    ])
  })

  it('creates, updates, removes products and resolves active selection', () => {
    const created = createProductRecord(
      { name: '  Unit Baru ', description: '  Deskripsi unit baru  ' },
      'prod-3',
      '2026-10-16T09:00:00.000Z'
    )
    expect(created.name).toBe('Unit Baru')
    expect(created.description).toBe('Deskripsi unit baru')

    const updated = applyProductUpdate(
      SAMPLE_PRODUCTS,
      'prod-1',
      { name: 'Beta Sensor Pro', description: 'Versi terbaru untuk suhu tinggi.' },
      '2026-10-17T09:00:00.000Z'
    )
    const edited = updated.find((p) => p.id === 'prod-1')
    expect(edited?.name).toBe('Beta Sensor Pro')

    const remaining = removeProductById(updated, 'prod-2')
    expect(remaining).toHaveLength(1)
    expect(resolveSelectedProductId(remaining, 'prod-2')).toBe('prod-1')
    expect(resolveSelectedProductId([], 'prod-1')).toBeNull()
  })
})
