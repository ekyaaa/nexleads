export type LeadPriority = 'high' | 'medium' | 'low'

export interface LeadDetails {
  contactPerson: string
  email: string
  dealValue: string
  timeline: string
  requirements: string[]
  summary: string
}

export interface LeadBrandBadge {
  priority: LeadPriority
  label: string
  score: string
}

export interface Lead {
  id: string
  companyName: string
  companyColor: string
  logoText: string
  brandBadge: LeadBrandBadge
  leadType: string
  extractedDate: string
  title: string
  description: string
  isResolved: boolean
  details?: LeadDetails
}

export type TabId = 'all' | 'review' | 'followup'

export interface TabItem {
  id: TabId | string
  label: string
  count: number
  iconName: 'inbox' | 'clock' | 'alert-circle'
  isAccent?: boolean
}
