import { z } from 'zod'

export const PRODUCT_NAME_MAX_LENGTH = 120
export const PRODUCT_DESCRIPTION_MAX_LENGTH = 2000

export const productDtoSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(PRODUCT_NAME_MAX_LENGTH),
  description: z.string().trim().min(1).max(PRODUCT_DESCRIPTION_MAX_LENGTH),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
})

export const productListDtoSchema = z.array(productDtoSchema)

export const productFormInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nama produk wajib diisi.')
    .max(
      PRODUCT_NAME_MAX_LENGTH,
      `Nama produk maksimal ${PRODUCT_NAME_MAX_LENGTH} karakter.`
    ),
  description: z
    .string()
    .trim()
    .min(1, 'Deskripsi produk wajib diisi.')
    .max(
      PRODUCT_DESCRIPTION_MAX_LENGTH,
      `Deskripsi produk maksimal ${PRODUCT_DESCRIPTION_MAX_LENGTH} karakter.`
    ),
})

export type ProductDto = z.infer<typeof productDtoSchema>
export type ProductFormInputDto = z.infer<typeof productFormInputSchema>
