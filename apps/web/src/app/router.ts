export const VALID_NAV_IDS = [
  'dashboard',
  'products',
  'campaign',
  'inbox',
  'settings',
] as const

export type NavId = (typeof VALID_NAV_IDS)[number]
export type CampaignStage = 1 | 2 | 3 | 4

export interface RouteMatch {
  navId: NavId
  campaignId: string
  campaignStage?: CampaignStage
}

const DEFAULT_CAMPAIGN_ID = 'cikarang-precision'

export function isValidNavId(id: string): id is NavId {
  return VALID_NAV_IDS.includes(id as NavId)
}

function parseCampaignStage(search: string): CampaignStage {
  const params = new URLSearchParams(search)
  const raw = params.get('stage')
  if (raw === '2') return 2
  if (raw === '3') return 3
  if (raw === '4') return 4
  return 1
}

/**
 * Parses current window location into canonical NexLeads sidebar routes.
 */
export function parseRouteFromLocation(): RouteMatch {
  if (typeof window === 'undefined') {
    return { navId: 'dashboard', campaignId: DEFAULT_CAMPAIGN_ID }
  }

  const pathname = window.location.pathname.replace(/^\/+/, '')
  const first = pathname.split('/')[0]

  if (first === 'products') {
    return { navId: 'products', campaignId: DEFAULT_CAMPAIGN_ID }
  }
  if (first === 'campaign') {
    return {
      navId: 'campaign',
      campaignId: DEFAULT_CAMPAIGN_ID,
      campaignStage: parseCampaignStage(window.location.search),
    }
  }
  if (first === 'inbox') {
    return { navId: 'inbox', campaignId: DEFAULT_CAMPAIGN_ID }
  }
  if (first === 'settings') {
    return { navId: 'settings', campaignId: DEFAULT_CAMPAIGN_ID }
  }

  return {
    navId: 'dashboard',
    campaignId: DEFAULT_CAMPAIGN_ID,
  }
}

export function getNavIdFromPath(): NavId {
  return parseRouteFromLocation().navId
}

export function getPathForNav(
  navId: NavId | string,
  campaignStage?: CampaignStage
): string {
  switch (navId) {
    case 'dashboard':
      return '/dashboard'
    case 'products':
      return '/products'
    case 'campaign':
      return campaignStage && campaignStage > 1
        ? `/campaign?stage=${campaignStage}`
        : '/campaign'
    case 'inbox':
      return '/inbox'
    case 'settings':
      return '/settings'
    default:
      return '/dashboard'
  }
}
