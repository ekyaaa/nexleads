import { describe, expect, it } from 'vitest'
import { deriveCampaignSentMessages } from '../model/inbox.rules'
import type {
  Campaign,
  CompanyCandidate,
  ContactItem,
  ConversationThread,
  OutreachDraft,
} from '@/features/store/demo-store.types'

function makeCampaign(id: string, name = 'Campaign A'): Campaign {
  return {
    id,
    name,
    status: 'running',
    productBrief: {
      name: 'Product A',
      solutionDescription: 'Desc',
      targetRegions: ['Bekasi'],
      targetIndustries: ['Manufacturing'],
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
  }
}

function makeCompany(id: string, campaignId: string, name: string): CompanyCandidate {
  return {
    id,
    name,
    normalizedDomain: `${id}.example`,
    industry: 'Manufacturing',
    subIndustry: 'Stamping',
    location: 'Bekasi',
    facilityType: 'Plant',
    employeeCount: 100,
    sizeLabel: '100 karyawan',
    classification: 'official_company',
    resolutionStatus: 'verified',
    shortlistStatus: 'approved',
    fitScore: 90,
    dataConfidence: 90,
    contactReadiness: 'ready',
    channelEligibility: 'wa_eligible',
    overviewText: 'Overview',
    scoringBreakdown: [],
    evidenceList: [],
    potentialNeeds: [],
    dataGaps: [],
    isMock: true,
    campaignId,
  }
}

function makeContact(id: string, companyId: string, personName: string): ContactItem {
  return {
    id,
    companyId,
    role: 'Plant Manager',
    personName,
    identityStatus: 'identified',
    verificationStatus: 'verified',
    primaryChannel: 'whatsapp',
    channelEligibility: 'eligible',
    consentStatus: 'opt_in_verified',
    phone: '+62 812-0000-0001',
    email: `${id}@example.com`,
    evidenceProvenance: 'Website',
    confidence: 95,
    lastCheckedAt: '2026-10-01',
  }
}

describe('Campaign Sent Messages Inbox Rules', () => {
  it('returns only simulated_sent drafts and outbound conversation messages scoped to the active campaign', () => {
    const campA = makeCampaign('camp-a', 'Campaign A')
    const companies = [
      makeCompany('comp-1', 'camp-a', 'PT Alpha'),
      makeCompany('comp-2', 'camp-b', 'PT Beta'),
    ]
    const contacts = [
      makeContact('cnt-1', 'comp-1', 'Budi'),
      makeContact('cnt-2', 'comp-2', 'Andi'),
    ]
    const drafts: OutreachDraft[] = [
      {
        id: 'd-sent-a',
        campaignId: 'camp-a',
        companyId: 'comp-1',
        contactId: 'cnt-1',
        channel: 'email',
        subject: 'Evaluasi Sensor',
        content: 'Halo Pak Budi, penawaran sensor.',
        evidenceRefs: [],
        stage: 'simulated_sent',
        revision: 1,
        approvedRevision: 1,
        sentAt: '2026-12-01T10:00:00Z',
        updatedAt: '2026-12-01T10:00:00Z',
      },
      {
        id: 'd-draft-a',
        campaignId: 'camp-a',
        companyId: 'comp-1',
        contactId: 'cnt-1',
        channel: 'whatsapp',
        content: 'Draft belum terkirim',
        evidenceRefs: [],
        stage: 'ready_for_review',
        revision: 1,
        updatedAt: '2026-12-01T09:00:00Z',
      },
      {
        id: 'd-sent-b',
        campaignId: 'camp-b',
        companyId: 'comp-2',
        contactId: 'cnt-2',
        channel: 'whatsapp',
        content: 'Halo Pak Andi dari campaign B',
        evidenceRefs: [],
        stage: 'simulated_sent',
        revision: 1,
        approvedRevision: 1,
        sentAt: '2026-12-01T10:05:00Z',
        updatedAt: '2026-12-01T10:05:00Z',
      },
    ]
    const conversations: ConversationThread[] = [
      {
        id: 'conv-1',
        companyId: 'comp-1',
        contactId: 'cnt-1',
        channel: 'whatsapp',
        outcome: 'meeting_requested',
        lastActivityAt: 'Just now',
        isSuppressed: false,
        messages: [
          {
            id: 'm-1',
            sender: 'user',
            text: 'Halo Pak Budi, penawaran sensor.',
            timestamp: 'Just now',
          },
          {
            id: 'm-2',
            sender: 'lead',
            text: 'Baik, mari jadwalkan demo.',
            timestamp: 'Just now',
          },
        ],
      },
      {
        id: 'conv-2',
        companyId: 'comp-2',
        contactId: 'cnt-2',
        channel: 'whatsapp',
        outcome: 'followup',
        lastActivityAt: 'Just now',
        isSuppressed: false,
        messages: [
          {
            id: 'm-3',
            sender: 'user',
            text: 'Pesan milik campaign B',
            timestamp: 'Just now',
          },
        ],
      },
    ]

    const messages = deriveCampaignSentMessages({
      campaign: campA,
      companies,
      contacts,
      drafts,
      conversations,
    })

    expect(messages).toHaveLength(1)
    expect(messages[0].companyName).toBe('PT Alpha')
    expect(messages[0].contactName).toBe('Budi')
    expect(messages[0].subject).toBe('Evaluasi Sensor')
    expect(messages[0].hasReply).toBe(true)
    expect(messages[0].latestReplyText).toBe('Baik, mari jadwalkan demo.')
  })

  it('returns an empty list when the campaign has no sent automated messages', () => {
    const campEmpty = makeCampaign('camp-empty', 'Campaign Empty')
    const messages = deriveCampaignSentMessages({
      campaign: campEmpty,
      companies: [],
      contacts: [],
      drafts: [],
      conversations: [],
    })
    expect(messages).toEqual([])
  })
})
