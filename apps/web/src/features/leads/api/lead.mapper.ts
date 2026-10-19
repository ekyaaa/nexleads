import type { LeadDto } from './lead.contracts'
import type { Lead } from '../model/lead.types'

export function mapLeadDtoToDomain(dto: LeadDto): Lead {
  return {
    id: dto.id,
    companyName: dto.companyName,
    companyColor: dto.companyColor,
    logoText: dto.logoText,
    brandBadge: {
      priority: dto.brandBadge.priority,
      label: dto.brandBadge.label,
      score: dto.brandBadge.score,
    },
    leadType: dto.leadType,
    extractedDate: dto.extractedDate,
    title: dto.title,
    description: dto.description,
    isResolved: dto.isResolved ?? false,
    details: dto.details
      ? {
          contactPerson: dto.details.contactPerson,
          email: dto.details.email,
          dealValue: dto.details.dealValue,
          timeline: dto.details.timeline,
          requirements: [...dto.details.requirements],
          summary: dto.details.summary,
        }
      : undefined,
  }
}

export function mapLeadListDtoToDomain(dtos: LeadDto[]): Lead[] {
  return dtos.map(mapLeadDtoToDomain)
}
