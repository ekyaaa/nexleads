export type CampaignStatus =
  | 'draft'
  | 'running'
  | 'paused'
  | 'icp_approved'
  | 'discovering'
  | 'review_ready'
  | 'active'

export interface IcpWeights {
  industry: number // default 30%
  productNeed: number // default 30%
  companySize: number // default 15%
  location: number // default 10%
  buyingSignals: number // default 15%
}

export interface IcpConfig {
  mustHaves: string[]
  preferences: string[]
  negativeFilters: string[]
  targetRoles: string[]
  weights: IcpWeights
  suggestedPainPoints: { text: string; isHypothesis: boolean }[]
  isApproved: boolean
}

export interface ContactTargets {
  minWhatsApp: number
  maxWhatsApp: number
  minEmail: number
  maxEmail: number
}

export interface ProductBrief {
  name: string
  solutionDescription: string
  brochureUrl?: string
  targetRegions: string[]
  targetIndustries: string[]
  preferredSize: string
  desiredProspectCount: number
  exclusions: string[]
  channelPreference: 'whatsapp_first' | 'email_first'
  contactTargets?: ContactTargets
}

export interface Campaign {
  id: string
  name: string
  status: CampaignStatus
  productBrief: ProductBrief
  icp: IcpConfig
  createdAt: string
  updatedAt: string
  isCollectingLeads?: boolean
  isOutreachActive?: boolean
}

export type VerificationStatus = 'verified' | 'unverified' | 'disputed' | 'unknown'
export type ProvenanceMethod = 'observed' | 'inferred' | 'hypothesis' | 'manual'

export interface EvidenceItem {
  id: string
  field: string
  value: string
  sourceName: string
  sourceUrl: string | null
  retrievedAt: string
  confidence: number // 0-100
  verificationStatus: VerificationStatus
  method: ProvenanceMethod
  isMock: boolean
  rawQuote?: string
}

export interface PotentialNeed {
  id: string
  need: string
  category: 'observed_fact' | 'inference' | 'hypothesis' | 'unknown'
  rationale: string
}

export interface ScoringDimension {
  dimension: keyof IcpWeights
  label: string
  score: number // 0-100
  weightPercent: number // e.g. 30
  weightedContribution: number // (score * weight) / 100
  reason: string
  isUnknown: boolean
}

export type CompanyClassification =
  | 'official_company'
  | 'directory'
  | 'blog'
  | 'job_portal'
  | 'marketplace'
  | 'unknown'

export type ResolutionStatus = 'verified' | 'near_match' | 'excluded' | 'unresolved'
export type ShortlistStatus = 'unreviewed' | 'approved' | 'excluded'
export type ContactReadiness = 'ready' | 'partial' | 'none'
export type ChannelEligibilityStatus =
  | 'wa_eligible'
  | 'email_eligible'
  | 'manual_review'
  | 'hold'
  | 'suppressed'

export interface CompanyCandidate {
  id: string
  name: string
  normalizedDomain: string
  industry: string
  subIndustry: string
  location: string
  facilityType: string
  employeeCount: number | null // null indicates unknown
  sizeLabel: string
  classification: CompanyClassification
  resolutionStatus: ResolutionStatus
  shortlistStatus: ShortlistStatus
  fitScore: number
  dataConfidence: number
  contactReadiness: ContactReadiness
  channelEligibility: ChannelEligibilityStatus
  overviewText: string
  scoringBreakdown: ScoringDimension[]
  evidenceList: EvidenceItem[]
  potentialNeeds: PotentialNeed[]
  dataGaps: string[]
  isMock: boolean
  campaignName?: string
  campaignId?: string
}

export type ContactIdentityStatus = 'role_only' | 'identified'
export type ContactChannelEligibility = 'eligible' | 'manual_review' | 'hold' | 'suppressed'
export type ConsentStatus = 'opt_in_verified' | 'legitimate_interest' | 'unverified'

export interface ContactItem {
  id: string
  companyId: string
  role: string
  personName: string | null // null for role-only
  identityStatus: ContactIdentityStatus
  verificationStatus: VerificationStatus
  primaryChannel: 'whatsapp' | 'email'
  channelEligibility: ContactChannelEligibility
  consentStatus: ConsentStatus
  phone: string | null // demo masked, e.g., '+62 812-****-4921 (Demo)'
  email: string | null // demo format, e.g., 'p.santoso@cikarang-presisi.example'
  evidenceProvenance: string
  confidence: number
  suppressionReason?: string
  lastCheckedAt: string
  rawQuote?: string
}

export type QueueItemStatus = 'idle' | 'queued' | 'sending' | 'dispatched' | 'skipped' | 'failed'

export type DraftStage = 'draft' | 'ready_for_review' | 'approved' | 'simulated_sent' | 'blocked'

export interface OutreachDraft {
  id: string
  campaignId: string
  companyId: string
  contactId: string
  channel: 'whatsapp' | 'email'
  subject?: string
  content: string
  evidenceRefs: string[]
  stage: DraftStage
  revision: number
  approvedRevision?: number
  sentAt?: string
  blockedReason?: string
  queueStatus?: QueueItemStatus
  updatedAt: string
}

export type ConversationOutcome =
  | 'interested'
  | 'not_interested'
  | 'objection'
  | 'followup'
  | 'meeting_requested'
  | 'opted_out'

export interface ConversationMessage {
  id: string
  sender: 'user' | 'lead'
  text: string
  timestamp: string
}

export interface ConversationThread {
  id: string
  companyId: string
  contactId: string
  channel: 'whatsapp' | 'email'
  outcome: ConversationOutcome
  messages: ConversationMessage[]
  lastActivityAt: string
  isSuppressed: boolean
}

export interface SuppressionRecord {
  id: string
  contactId: string
  companyId: string
  channel: 'whatsapp' | 'email' | 'all'
  reason: string
  suppressedAt: string
}

export interface FollowUpTask {
  id: string
  conversationId: string
  companyName: string
  title: string
  dueDate: string
  isCompleted: boolean
}

export interface QueryRunDiagnostics {
  inspectedCandidates: number
  uniqueDomains: number
  verifiedCompanies: number
  qualifiedCandidates: number
  queryPrecisionPercent: number
  lastRunAt: string
}

export interface FunnelMetrics {
  candidatesCount: number
  officialVerifiedCount: number
  icpQualifiedCount: number
  shortlistedCount: number
  contactsReviewedCount: number
  channelEligibleCount: number
  draftApprovedCount: number
  simulatedOutreachCount: number
  simulatedReplyCount: number
  meetingRequestedCount: number
  suppressionCount: number
  // Derived Rates
  verificationRatePercent: number
  qualificationRatePercent: number
  replyRatePercent: number
  meetingRatePercent: number
}

export interface NexLeadsStoreState {
  campaign: Campaign
  campaigns: Campaign[]
  activeCampaignId: string
  companies: CompanyCandidate[]
  contacts: ContactItem[]
  drafts: OutreachDraft[]
  conversations: ConversationThread[]
  suppressions: SuppressionRecord[]
  tasks: FollowUpTask[]
  diagnostics: QueryRunDiagnostics
  selectedCompanyId: string | null
  selectedContactId: string | null
  activeDraftId: string | null
  isDemoData: boolean
}
