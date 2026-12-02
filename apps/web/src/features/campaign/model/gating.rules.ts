export interface OutreachGatingParams {
  companyShortlistStatus: string
  contactChannelEligibility: string
  isSuppressed: boolean
  draftStage: string
  draftRevision: number
  approvedRevision?: number
  isDemoMode: boolean
}

export interface GatingCheckResult {
  isEligibleToSimulate: boolean
  blockerReasons: string[]
}

/**
 * Strict Channel Gating Safety Invariant:
 * Pure rule determining whether an outreach message can be sent in simulation.
 * NEVER allows sending if company is unapproved, contact is suppressed or ineligible,
 * or if the draft has been edited after human approval.
 */
export function checkOutreachEligibility(
  params: OutreachGatingParams
): GatingCheckResult {
  const blockerReasons: string[] = []

  if (params.companyShortlistStatus !== 'approved') {
    blockerReasons.push('Company has not been approved in shortlist')
  }

  if (params.contactChannelEligibility !== 'eligible') {
    blockerReasons.push(
      `Channel status is '${params.contactChannelEligibility}' (requires manual review or verified opt-in)`
    )
  }

  if (params.isSuppressed) {
    blockerReasons.push('Contact/channel is suppressed or recipient has opted out')
  }

  if (params.draftStage !== 'approved') {
    blockerReasons.push('Outreach draft has not received human approval')
  }

  if (
    params.draftStage === 'approved' &&
    params.draftRevision !== params.approvedRevision
  ) {
    blockerReasons.push('Draft was edited after approval; requires re-approval')
  }

  if (!params.isDemoMode) {
    blockerReasons.push('Live provider send is disabled in Phase 1 demo')
  }

  return {
    isEligibleToSimulate: blockerReasons.length === 0,
    blockerReasons,
  }
}
