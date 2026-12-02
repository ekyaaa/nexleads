import type { ProductDto } from './product.contracts'
import type { Product } from '../model/product.types'

export function mapProductDtoToDomain(dto: ProductDto): Product {
  return {
    id: dto.id,
    name: dto.name.trim(),
    description: dto.description.trim(),
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  }
}

export function mapProductListDtoToDomain(dtos: ProductDto[]): Product[] {
  return dtos.map(mapProductDtoToDomain)
}

export function mapProductDomainToDto(product: Product): ProductDto {
  return {
    id: product.id,
    name: product.name.trim(),
    description: product.description.trim(),
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  }
}
