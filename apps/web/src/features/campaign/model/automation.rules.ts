import type {
  Campaign,
  CompanyCandidate,
  ContactItem,
  SuppressionRecord,
} from '@/features/store/demo-store.types'

export interface CampaignAutomationReadiness {
  totalPicCount: number
  eligiblePicCount: number
  hasPic: boolean
  isAutomationRunning: boolean
  canToggleAutomation: boolean
  reason: string
}

/**
 * Pure domain rule evaluating campaign automation state and PIC availability.
 * Campaigns can always be started from the directory so Discovery and Outreach
 * run even before PICs are populated in Stage 2.
 */
export function evaluateCampaignAutomationReadiness(
  campaign: Campaign,
  companies: CompanyCandidate[],
  contacts: ContactItem[],
  suppressions: SuppressionRecord[] = []
): CampaignAutomationReadiness {
  const campaignCompanyIds = new Set(
    companies
      .filter(
        (cp) =>
          (cp.campaignId === campaign.id || cp.campaignName === campaign.name) &&
          cp.shortlistStatus !== 'excluded'
      )
      .map((cp) => cp.id)
  )

  const suppressedContactIds = new Set(
    suppressions.map((s) => s.contactId).filter((id): id is string => Boolean(id))
  )
  const suppressedCompanyIds = new Set(
    suppressions.filter((s) => !s.contactId).map((s) => s.companyId)
  )

  const campaignContacts = contacts.filter((cnt) => campaignCompanyIds.has(cnt.companyId))

  const activePics = campaignContacts.filter((cnt) => {
    if (cnt.channelEligibility === 'suppressed') return false
    if (suppressedContactIds.has(cnt.id)) return false
    if (suppressedCompanyIds.has(cnt.companyId)) return false
    return Boolean(cnt.phone || cnt.email || cnt.personName)
  })

  const totalPicCount = campaignContacts.length
  const eligiblePicCount = activePics.length
  const hasPic = eligiblePicCount > 0
  const isAutomationRunning = Boolean(
    campaign.isCollectingLeads ||
      campaign.isOutreachActive ||
      campaign.status === 'running' ||
      campaign.status === 'active'
  )

  const canToggleAutomation = true

  const reason = isAutomationRunning
    ? 'Otomasi sedang berjalan (Discovery & Outreach aktif)'
    : hasPic
      ? `Siap jalankan otomasi (${eligiblePicCount} PIC tersedia)`
      : 'Siap jalankan otomasi (Discovery & Outreach)'

  return {
    totalPicCount,
    eligiblePicCount,
    hasPic,
    isAutomationRunning,
    canToggleAutomation,
    reason,
  }
}
