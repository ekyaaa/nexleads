import type {
  Campaign,
  CompanyCandidate,
  ContactItem,
  ConversationOutcome,
  ConversationThread,
  OutreachDraft,
} from '@/features/store/demo-store.types'

export interface SentCampaignMessage {
  id: string
  campaignId: string
  companyId: string
  companyName: string
  contactId: string
  contactName: string
  contactRole: string
  contactAddress: string
  channel: 'whatsapp' | 'email'
  subject?: string
  content: string
  sentAt: string
  sortTimestamp: number
  hasReply: boolean
  latestReplyText?: string
  latestReplyAt?: string
  outcome?: ConversationOutcome
  conversationId?: string
}

export interface DeriveCampaignSentMessagesParams {
  campaign: Campaign
  companies: CompanyCandidate[]
  contacts: ContactItem[]
  drafts: OutreachDraft[]
  conversations: ConversationThread[]
}

function parseSortableTime(value?: string): number {
  if (!value) return 0
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function normalizeMessageKey(contactId: string, content: string): string {
  return `${contactId}::${content.trim()}`
}

/**
 * Pure selector extracting all outreach messages that have been automated/sent
 * for the given campaign, combining simulated_sent drafts and outbound user
 * messages in campaign conversations without duplication.
 */
export function deriveCampaignSentMessages({
  campaign,
  companies,
  contacts,
  drafts,
  conversations,
}: DeriveCampaignSentMessagesParams): SentCampaignMessage[] {
  const campaignCompanies = companies.filter(
    (cp) => cp.campaignId === campaign.id || cp.campaignName === campaign.name
  )
  const companyMap = new Map(campaignCompanies.map((c) => [c.id, c]))
  const allCompanyMap = new Map(companies.map((c) => [c.id, c]))
  const contactMap = new Map(contacts.map((c) => [c.id, c]))

  const conversationByContactId = new Map<string, ConversationThread>()
  for (const conv of conversations) {
    if (!conversationByContactId.has(conv.contactId)) {
      conversationByContactId.set(conv.contactId, conv)
    }
  }

  const results: SentCampaignMessage[] = []
  const seenKeys = new Set<string>()

  // 1. Sent drafts scoped to this campaign
  const sentDrafts = drafts.filter(
    (d) =>
      d.stage === 'simulated_sent' &&
      (d.campaignId === campaign.id || companyMap.has(d.companyId))
  )

  for (const draft of sentDrafts) {
    const company = companyMap.get(draft.companyId) || allCompanyMap.get(draft.companyId)
    const contact = contactMap.get(draft.contactId)
    const conv = conversationByContactId.get(draft.contactId)
    const leadReplies = conv?.messages.filter((m) => m.sender === 'lead') || []
    const latestReply = leadReplies[leadReplies.length - 1]

    const sentAt = draft.sentAt || draft.updatedAt
    const key = normalizeMessageKey(draft.contactId, draft.content)
    seenKeys.add(key)

    results.push({
      id: `sent-draft-${draft.id}`,
      campaignId: campaign.id,
      companyId: draft.companyId,
      companyName: company?.name || 'Perusahaan Target',
      contactId: draft.contactId,
      contactName: contact?.personName || contact?.role || 'PIC Target',
      contactRole: contact?.role || 'Decision Maker',
      contactAddress:
        draft.channel === 'email'
          ? contact?.email || '-'
          : contact?.phone || contact?.email || '-',
      channel: draft.channel,
      subject: draft.subject,
      content: draft.content,
      sentAt,
      sortTimestamp: parseSortableTime(sentAt),
      hasReply: Boolean(latestReply),
      latestReplyText: latestReply?.text,
      latestReplyAt: latestReply?.timestamp,
      outcome: conv?.outcome,
      conversationId: conv?.id,
    })
  }

  // 2. Outbound user messages inside conversations belonging to this campaign's companies
  for (const conv of conversations) {
    const company = companyMap.get(conv.companyId)
    if (!company) continue

    const contact = contactMap.get(conv.contactId)
    const leadReplies = conv.messages.filter((m) => m.sender === 'lead')
    const latestReply = leadReplies[leadReplies.length - 1]
    const outboundMessages = conv.messages.filter((m) => m.sender === 'user')

    for (const msg of outboundMessages) {
      const key = normalizeMessageKey(conv.contactId, msg.text)
      if (seenKeys.has(key)) continue
      seenKeys.add(key)

      results.push({
        id: `sent-conv-${conv.id}-${msg.id}`,
        campaignId: campaign.id,
        companyId: conv.companyId,
        companyName: company.name,
        contactId: conv.contactId,
        contactName: contact?.personName || contact?.role || 'PIC Target',
        contactRole: contact?.role || 'Decision Maker',
        contactAddress:
          conv.channel === 'email'
            ? contact?.email || '-'
            : contact?.phone || contact?.email || '-',
        channel: conv.channel,
        content: msg.text,
        sentAt: msg.timestamp,
        sortTimestamp: parseSortableTime(msg.timestamp),
        hasReply: Boolean(latestReply),
        latestReplyText: latestReply?.text,
        latestReplyAt: latestReply?.timestamp,
        outcome: conv.outcome,
        conversationId: conv.id,
      })
    }
  }

  return results.sort((a, b) => b.sortTimestamp - a.sortTimestamp)
}
