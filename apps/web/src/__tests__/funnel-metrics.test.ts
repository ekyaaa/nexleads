import { describe, it, expect } from 'vitest'
import { deriveFunnelMetrics, applyOptOutSuppression } from '../features/sales'
import { getInitialNexLeadsState } from '../features/store/fixtures/manufacturing-cikarang.seed'

describe('Domain Rules: Funnel Metrics & Opt-Out Suppression', () => {
  it('derives accurate funnel metrics and conversion rates from store state', () => {
    const initialState = getInitialNexLeadsState()
    const metrics = deriveFunnelMetrics(initialState)

    expect(metrics.candidatesCount).toBe(initialState.companies.length)
    expect(metrics.officialVerifiedCount).toBe(
      initialState.companies.filter(
        (c) => c.classification === 'official_company' && c.resolutionStatus === 'verified'
      ).length
    )
    expect(metrics.shortlistedCount).toBe(
      initialState.companies.filter((c) => c.shortlistStatus === 'approved').length
    )
    expect(metrics.verificationRatePercent).toBeGreaterThan(0)
    expect(metrics.qualificationRatePercent).toBeGreaterThan(0)
  })

  it('immediately suppresses contact and marks conversation as opted out on opt-out action', () => {
    const state = getInitialNexLeadsState()
    const targetContactId = 'cnt-01' // Bambang Sudiro

    const nextState = applyOptOutSuppression(
      state,
      targetContactId,
      'whatsapp',
      'Stop contact requested'
    )

    // 1. Suppression record created
    expect(nextState.suppressions.some((s) => s.contactId === targetContactId)).toBe(true)

    // 2. Contact channel eligibility set to suppressed
    const contact = nextState.contacts.find((c) => c.id === targetContactId)
    expect(contact?.channelEligibility).toBe('suppressed')

    // 3. Conversation outcome updated to opted_out
    const conversation = nextState.conversations.find((c) => c.contactId === targetContactId)
    expect(conversation?.outcome).toBe('opted_out')
    expect(conversation?.isSuppressed).toBe(true)

    // 4. Pending drafts for that contact blocked
    const drafts = nextState.drafts.filter((d) => d.contactId === targetContactId)
    drafts.forEach((d) => {
      expect(d.stage).toBe('blocked')
    })
  })
})
