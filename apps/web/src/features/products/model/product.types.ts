export interface Product {
  id: string
  name: string
  description: string
  createdAt: string
  updatedAt: string
}

export interface ProductFormValues {
  name: string
  description: string
}

export interface ProductValidationErrors {
  name?: string
  description?: string
}

export interface ProductValidationResult {
  isValid: boolean
  errors: ProductValidationErrors
}

export type ProductSortOrder = 'updated_desc' | 'name_asc' | 'name_desc'
