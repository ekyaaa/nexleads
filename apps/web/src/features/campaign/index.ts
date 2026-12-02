export { CampaignBuilderView } from './ui/CampaignBuilderView'
export { CampaignBuilderSkeleton } from './ui/CampaignBuilderSkeleton'
export { CampaignBreadcrumbStepper } from './ui/CampaignBreadcrumbStepper'
export { CampaignTableView } from './ui/CampaignTableView'
export { CampaignDetailModal } from './ui/CampaignDetailModal'
export { CompanyDetailModal } from './ui/CompanyDetailModal'
export { CampaignLeadExplorerStage } from './ui/CampaignLeadExplorerStage'
export { CampaignOutreachStudioStage } from './ui/CampaignOutreachStudioStage'
export { CampaignInboxStage } from './ui/CampaignInboxStage'
export { deriveCampaignSentMessages } from './model/inbox.rules'
export type { SentCampaignMessage, DeriveCampaignSentMessagesParams } from './model/inbox.rules'
export {
  calculateFitScoreFromBreakdown,
  validateIcpWeights,
  recalculateAllCompanyScores,
  DEFAULT_ICP_WEIGHTS,
} from './model/icp.rules'
export {
  generateDiscoveredCompanies,
  clampDiscoveryBatchCount,
  stepDiscoveryBatchCount,
  validateDiscoveryBatchInput,
  MIN_DISCOVERY_BATCH,
} from './model/discovery.rules'
export type { DiscoveryBatchValidationResult } from './model/discovery.rules'
export {
  INDONESIAN_INDUSTRIAL_REGIONS,
  formatRegionTag,
} from './model/regions'
export type { ProvinceWithRegencies } from './model/regions'
export { checkOutreachEligibility } from './model/gating.rules'
export type { OutreachGatingParams, GatingCheckResult } from './model/gating.rules'
export { evaluateCampaignAutomationReadiness } from './model/automation.rules'
export type { CampaignAutomationReadiness } from './model/automation.rules'

