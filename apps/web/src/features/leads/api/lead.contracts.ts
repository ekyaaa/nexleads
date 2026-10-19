import { z } from 'zod'

export const leadBrandBadgeDtoSchema = z.object({
  priority: z.enum(['high', 'medium', 'low']),
  label: z.string(),
  score: z.string(),
})

export const leadDetailsDtoSchema = z.object({
  contactPerson: z.string(),
  email: z.string().email().or(z.string()),
  dealValue: z.string(),
  timeline: z.string(),
  requirements: z.array(z.string()),
  summary: z.string(),
})

export const leadDtoSchema = z.object({
  id: z.string(),
  companyName: z.string(),
  companyColor: z.string(),
  logoText: z.string(),
  brandBadge: leadBrandBadgeDtoSchema,
  leadType: z.string(),
  extractedDate: z.string(),
  title: z.string(),
  description: z.string(),
  isResolved: z.boolean().optional().default(false),
  details: leadDetailsDtoSchema.optional(),
})

export const leadListDtoSchema = z.array(leadDtoSchema)

export const tabItemDtoSchema = z.object({
  id: z.string(),
  label: z.string(),
  count: z.number().int().nonnegative(),
  iconName: z.enum(['inbox', 'clock', 'alert-circle']),
  isAccent: z.boolean().optional(),
})

export const tabListDtoSchema = z.array(tabItemDtoSchema)

export type LeadDto = z.infer<typeof leadDtoSchema>
export type LeadDetailsDto = z.infer<typeof leadDetailsDtoSchema>
export type TabItemDto = z.infer<typeof tabItemDtoSchema>
