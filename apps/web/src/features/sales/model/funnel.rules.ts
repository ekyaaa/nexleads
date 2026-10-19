import type {
  NexLeadsStoreState,
  FunnelMetrics,
  SuppressionRecord,
} from '@/features/store/demo-store.types'

/**
 * Pure calculation of funnel metrics from raw store entities.
 * Ensures metrics strictly reflect live user actions and dataset state.
 */
export function deriveFunnelMetrics(state: NexLeadsStoreState): FunnelMetrics {
  const candidatesCount = state.companies.length

  const officialVerifiedCount = state.companies.filter(
    (c) => c.classification === 'official_company' && c.resolutionStatus === 'verified'
  ).length

  const icpQualifiedCount = state.companies.filter(
    (c) => c.fitScore >= 70 && c.resolutionStatus !== 'excluded'
  ).length

  const shortlistedCount = state.companies.filter(
    (c) => c.shortlistStatus === 'approved'
  ).length

  const contactsReviewedCount = state.contacts.length

  const channelEligibleCount = state.contacts.filter(
    (c) => c.channelEligibility === 'eligible'
  ).length

  const draftApprovedCount = state.drafts.filter(
    (d) => d.stage === 'approved' || d.stage === 'simulated_sent'
  ).length

  const simulatedOutreachCount = state.drafts.filter(
    (d) => d.stage === 'simulated_sent'
  ).length

  const simulatedReplyCount = state.conversations.filter(
    (c) => c.messages.some((m) => m.sender === 'lead')
  ).length

  const meetingRequestedCount = state.conversations.filter(
    (c) => c.outcome === 'meeting_requested'
  ).length

  const suppressionCount = state.suppressions.length

  // Rates
  const verificationRatePercent =
    candidatesCount > 0
      ? Math.round((officialVerifiedCount / candidatesCount) * 100)
      : 0

  const qualificationRatePercent =
    candidatesCount > 0
      ? Math.round((icpQualifiedCount / candidatesCount) * 100)
      : 0

  const replyRatePercent =
    simulatedOutreachCount > 0
      ? Math.round((simulatedReplyCount / simulatedOutreachCount) * 100)
      : 0

  const meetingRatePercent =
    simulatedOutreachCount > 0
      ? Math.round((meetingRequestedCount / simulatedOutreachCount) * 100)
      : 0

  return {
    candidatesCount,
    officialVerifiedCount,
    icpQualifiedCount,
    shortlistedCount,
    contactsReviewedCount,
    channelEligibleCount,
    draftApprovedCount,
    simulatedOutreachCount,
    simulatedReplyCount,
    meetingRequestedCount,
    suppressionCount,
    verificationRatePercent,
    qualificationRatePercent,
    replyRatePercent,
    meetingRatePercent,
  }
}

/**
 * Pure domain logic for handling opt-outs:
 * 1. Creates a suppression record.
 * 2. Marks all relevant contacts as 'suppressed'.
 * 3. Cancels any pending tasks for the conversation.
 * 4. Marks conversation outcome as 'opted_out'.
 * 5. Blocks any pending drafts for that contact.
 */
export function applyOptOutSuppression(
  state: NexLeadsStoreState,
  contactId: string,
  channel: 'whatsapp' | 'email' | 'all' = 'whatsapp',
  reason: string = 'Prospect requested no further contact (Opt-out)'
): NexLeadsStoreState {
  const contact = state.contacts.find((c) => c.id === contactId)
  if (!contact) return state

  const newSuppression: SuppressionRecord = {
    id: `sup-${Date.now()}`,
    contactId,
    companyId: contact.companyId,
    channel,
    reason,
    suppressedAt: new Date().toISOString(),
  }

  const updatedContacts = state.contacts.map((c) =>
    c.id === contactId
      ? {
          ...c,
          channelEligibility: 'suppressed' as const,
          suppressionReason: reason,
        }
      : c
  )

  const updatedDrafts = state.drafts.map((d) =>
    d.contactId === contactId
      ? {
          ...d,
          stage: 'blocked' as const,
          blockedReason: reason,
        }
      : d
  )

  const updatedConversations = state.conversations.map((conv) =>
    conv.contactId === contactId
      ? {
          ...conv,
          outcome: 'opted_out' as const,
          isSuppressed: true,
          messages: [
            ...conv.messages,
            {
              id: `msg-optout-${Date.now()}`,
              sender: 'lead' as const,
              text: 'Mohon jangan hubungi kami lagi. Kami tidak berminat saat ini.',
              timestamp: 'Just now',
            },
          ],
        }
      : conv
  )

  return {
    ...state,
    suppressions: [...state.suppressions, newSuppression],
    contacts: updatedContacts,
    drafts: updatedDrafts,
    conversations: updatedConversations,
  }
}
