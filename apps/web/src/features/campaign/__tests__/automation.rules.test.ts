import { describe, expect, it } from 'vitest'
import { evaluateCampaignAutomationReadiness } from '../model/automation.rules'
import type {
  Campaign,
  CompanyCandidate,
  ContactItem,
  SuppressionRecord,
} from '@/features/store/demo-store.types'

function makeCampaign(overrides: Partial<Campaign> = {}): Campaign {
  return {
    id: 'camp-1',
    name: 'Test Campaign',
    status: 'draft',
    productBrief: {
      name: 'Test Product',
      solutionDescription: 'Test description',
      targetRegions: ['Bekasi'],
      targetIndustries: ['Automotive'],
      preferredSize: '50-500',
      desiredProspectCount: 10,
      exclusions: [],
      channelPreference: 'whatsapp_first',
    },
    icp: {
      mustHaves: [],
      preferences: [],
      negativeFilters: [],
      targetRoles: [],
      weights: {
        industry: 30,
        productNeed: 30,
        companySize: 15,
        location: 10,
        buyingSignals: 15,
      },
      suggestedPainPoints: [],
      isApproved: true,
    },
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    isCollectingLeads: false,
    isOutreachActive: false,
    ...overrides,
  }
}

function makeCompany(overrides: Partial<CompanyCandidate> = {}): CompanyCandidate {
  return {
    id: 'comp-1',
    name: 'PT Uji Presisi',
    normalizedDomain: 'uji.example',
    industry: 'Automotive',
    subIndustry: 'Stamping',
    location: 'Bekasi',
    facilityType: 'Plant',
    employeeCount: 120,
    sizeLabel: '120 karyawan',
    classification: 'official_company',
    resolutionStatus: 'verified',
    shortlistStatus: 'approved',
    fitScore: 90,
    dataConfidence: 90,
    contactReadiness: 'ready',
    channelEligibility: 'wa_eligible',
    overviewText: 'Test',
    scoringBreakdown: [],
    evidenceList: [],
    potentialNeeds: [],
    dataGaps: [],
    isMock: true,
    campaignId: 'camp-1',
    ...overrides,
  }
}

function makeContact(overrides: Partial<ContactItem> = {}): ContactItem {
  return {
    id: 'cnt-1',
    companyId: 'comp-1',
    role: 'Plant Manager',
    personName: 'Budi',
    identityStatus: 'identified',
    verificationStatus: 'verified',
    primaryChannel: 'whatsapp',
    channelEligibility: 'eligible',
    consentStatus: 'opt_in_verified',
    phone: '+62 812-0000-0001',
    email: 'budi@uji.example',
    evidenceProvenance: 'Website',
    confidence: 95,
    lastCheckedAt: '2026-10-01',
    ...overrides,
  }
}

describe('Campaign Automation Readiness Rules', () => {
  it('allows starting automation even when campaign has no companies or PICs yet', () => {
    const campaign = makeCampaign()
    const result = evaluateCampaignAutomationReadiness(campaign, [], [], [])

    expect(result.hasPic).toBe(false)
    expect(result.eligiblePicCount).toBe(0)
    expect(result.canToggleAutomation).toBe(true)
    expect(result.isAutomationRunning).toBe(false)
  })

  it('counts active PICs when companies and contacts exist', () => {
    const campaign = makeCampaign()
    const companies = [makeCompany()]
    const contacts = [makeContact()]

    const result = evaluateCampaignAutomationReadiness(campaign, companies, contacts, [])
    expect(result.hasPic).toBe(true)
    expect(result.eligiblePicCount).toBe(1)
    expect(result.canToggleAutomation).toBe(true)
  })

  it('excludes suppressed contacts and excluded companies from PIC count while still allowing run', () => {
    const campaign = makeCampaign()
    const companies = [
      makeCompany({ id: 'comp-active' }),
      makeCompany({ id: 'comp-excluded', shortlistStatus: 'excluded' }),
    ]
    const contacts = [
      makeContact({ id: 'cnt-sup', companyId: 'comp-active', channelEligibility: 'suppressed' }),
      makeContact({ id: 'cnt-rec', companyId: 'comp-active' }),
      makeContact({ id: 'cnt-exc', companyId: 'comp-excluded' }),
    ]
    const suppressions: SuppressionRecord[] = [
      {
        id: 'sup-1',
        companyId: 'comp-active',
        contactId: 'cnt-rec',
        channel: 'all',
        reason: 'Opt-out',
        suppressedAt: '2026-10-01',
      },
    ]

    const result = evaluateCampaignAutomationReadiness(
      campaign,
      companies,
      contacts,
      suppressions
    )
    expect(result.hasPic).toBe(false)
    expect(result.eligiblePicCount).toBe(0)
    expect(result.canToggleAutomation).toBe(true)
  })

  it('detects running state when campaign discovery or outreach is active', () => {
    const campaign = makeCampaign({ status: 'running', isOutreachActive: true })
    const result = evaluateCampaignAutomationReadiness(campaign, [], [], [])

    expect(result.isAutomationRunning).toBe(true)
    expect(result.canToggleAutomation).toBe(true)
  })
})
