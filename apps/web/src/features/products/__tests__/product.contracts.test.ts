import { describe, it, expect } from 'vitest'
import {
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
  productDtoSchema,
  productFormInputSchema,
  productListDtoSchema,
} from '../api/product.contracts'
import { mapProductDtoToDomain } from '../api/product.mapper'
import { SEEDED_PRODUCTS } from '../api/product.seed'

describe('Product Contracts (Zod Runtime Validation)', () => {
  it('validates all initial seeded dummy products against productListDtoSchema', () => {
    const parsed = productListDtoSchema.parse(SEEDED_PRODUCTS)
    expect(parsed.length).toBeGreaterThanOrEqual(3)
    expect(parsed.map((item) => item.name)).toContain(
      'NexFlow Industrial Automation Suite'
    )
  })
  it('validates a well-formed Product DTO and trims whitespace', () => {
    const rawPayload = {
      id: 'prod-01',
      name: '  Sensor Suhu Industri  ',
      description: '  Pemantauan suhu real-time untuk lini produksi.  ',
      createdAt: '2026-10-15T08:00:00.000Z',
      updatedAt: '2026-10-15T08:00:00.000Z',
    }

    const dto = productDtoSchema.parse(rawPayload)
    expect(dto.name).toBe('Sensor Suhu Industri')

    const domain = mapProductDtoToDomain(dto)
    expect(domain).toEqual({
      id: 'prod-01',
      name: 'Sensor Suhu Industri',
      description: 'Pemantauan suhu real-time untuk lini produksi.',
      createdAt: '2026-10-15T08:00:00.000Z',
      updatedAt: '2026-10-15T08:00:00.000Z',
    })
  })

  it('rejects malformed or incomplete product payloads', () => {
    expect(() =>
      productDtoSchema.parse({
        id: 'prod-bad',
        name: '   ',
        description: 'Ada deskripsi',
        createdAt: '2026-10-15T08:00:00.000Z',
        updatedAt: '2026-10-15T08:00:00.000Z',
      })
    ).toThrow()

    expect(() =>
      productListDtoSchema.parse([
        {
          id: 'prod-missing-desc',
          name: 'Tanpa Deskripsi',
        },
      ])
    ).toThrow()
  })

  it('validates product form input constraints', () => {
    const valid = productFormInputSchema.safeParse({
      name: 'Modul PLC Compact',
      description: 'Kontrol otomasi untuk mesin packaging lini menengah.',
    })
    expect(valid.success).toBe(true)

    const tooLongName = productFormInputSchema.safeParse({
      name: 'A'.repeat(PRODUCT_NAME_MAX_LENGTH + 1),
      description: 'Deskripsi valid.',
    })
    expect(tooLongName.success).toBe(false)

    const tooLongDesc = productFormInputSchema.safeParse({
      name: 'Nama Valid',
      description: 'B'.repeat(PRODUCT_DESCRIPTION_MAX_LENGTH + 1),
    })
    expect(tooLongDesc.success).toBe(false)
  })
})
