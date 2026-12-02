import { describe, it, expect } from 'vitest'
import { checkOutreachEligibility } from '../features/campaign'

describe('Domain Rules: Channel Gating & Safety Invariants', () => {
  const validBaseParams = {
    companyShortlistStatus: 'approved',
    contactChannelEligibility: 'eligible',
    isSuppressed: false,
    draftStage: 'approved',
    draftRevision: 1,
    approvedRevision: 1,
    isDemoMode: true,
  }

  it('permits simulated send when all 6 safety criteria are satisfied', () => {
    const result = checkOutreachEligibility(validBaseParams)
    expect(result.isEligibleToSimulate).toBe(true)
    expect(result.blockerReasons).toEqual([])
  })

  it('blocks simulated send if company is not shortlisted', () => {
    const result = checkOutreachEligibility({
      ...validBaseParams,
      companyShortlistStatus: 'unreviewed',
    })
    expect(result.isEligibleToSimulate).toBe(false)
    expect(result.blockerReasons).toContain(
      'Company has not been approved in shortlist'
    )
  })

  it('blocks simulated send if contact is marked suppressed or recipient opted out', () => {
    const result = checkOutreachEligibility({
      ...validBaseParams,
      isSuppressed: true,
    })
    expect(result.isEligibleToSimulate).toBe(false)
    expect(result.blockerReasons).toContain(
      'Contact/channel is suppressed or recipient has opted out'
    )
  })

  it('blocks simulated send if draft was modified after human approval (revision mismatch)', () => {
    const result = checkOutreachEligibility({
      ...validBaseParams,
      draftRevision: 2, // Modified to revision 2!
      approvedRevision: 1, // Only revision 1 was approved
    })
    expect(result.isEligibleToSimulate).toBe(false)
    expect(result.blockerReasons).toContain(
      'Draft was edited after approval; requires re-approval'
    )
  })

  it('blocks simulated send if channel eligibility is manual_review or hold', () => {
    const result = checkOutreachEligibility({
      ...validBaseParams,
      contactChannelEligibility: 'manual_review',
    })
    expect(result.isEligibleToSimulate).toBe(false)
    expect(result.blockerReasons.some((r) => r.includes('manual review'))).toBe(true)
  })
})
