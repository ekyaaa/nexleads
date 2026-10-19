export const VALID_NAV_IDS = [
  'dashboard', // Sales Dashboard Overview
  'campaign', // Campaign Builder + ICP
  'leads', // Lead Explorer
  'worker', // Worker Detail & Queue Monitoring
  'company', // Company Intelligence (details)
  'contacts', // Contact Finder
  'outreach', // Outreach Studio
  'inbox', // Sales Inbox
  'settings', // Quick Settings
] as const

export type NavId = (typeof VALID_NAV_IDS)[number]

export interface RouteMatch {
  navId: NavId
  campaignId: string
  companyId?: string
  tab?: string
}

const DEFAULT_CAMPAIGN_ID = 'cikarang-precision'

export function isValidNavId(id: string): id is NavId {
  return VALID_NAV_IDS.includes(id as NavId)
}

/**
 * Parses current window location into canonical NexLeads route parameters
 */
export function parseRouteFromLocation(): RouteMatch {
  if (typeof window === 'undefined') {
    return { navId: 'dashboard', campaignId: DEFAULT_CAMPAIGN_ID }
  }

  const pathname = window.location.pathname.replace(/^\/+/, '')
  const segments = pathname.split('/')
  const first = segments[0]

  // Direct clean paths (primary clean URL architecture)
  if (first === 'outreach') {
    return { navId: 'outreach', campaignId: DEFAULT_CAMPAIGN_ID }
  }
  if (first === 'leads') {
    return { navId: 'leads', campaignId: DEFAULT_CAMPAIGN_ID }
  }
  if (first === 'campaign' || (first === 'campaigns' && segments.length === 1)) {
    return { navId: 'campaign', campaignId: DEFAULT_CAMPAIGN_ID }
  }
  if (first === 'worker') {
    return { navId: 'worker', campaignId: segments[1] || DEFAULT_CAMPAIGN_ID }
  }
  if ((first === 'companies' || first === 'company') && segments[1]) {
    return {
      navId: 'company',
      campaignId: DEFAULT_CAMPAIGN_ID,
      companyId: segments[1],
    }
  }
  if (first === 'inbox') {
    return { navId: 'inbox', campaignId: DEFAULT_CAMPAIGN_ID }
  }
  if (first === 'sales' || first === 'dashboard') {
    return { navId: 'dashboard', campaignId: DEFAULT_CAMPAIGN_ID }
  }
  if (first === 'contacts') {
    return { navId: 'leads', campaignId: DEFAULT_CAMPAIGN_ID }
  }
  if (first === 'settings') {
    return { navId: 'settings', campaignId: DEFAULT_CAMPAIGN_ID }
  }

  // Backward compatibility with legacy /campaigns/:campaignId/... paths:
  // Route 1: /campaigns/:campaignId/companies/:companyId
  if (segments[0] === 'campaigns' && segments[2] === 'companies' && segments[3]) {
    return {
      navId: 'company',
      campaignId: segments[1] || DEFAULT_CAMPAIGN_ID,
      companyId: segments[3],
    }
  }

  // Route 2: /campaigns/:campaignId/leads
  if (segments[0] === 'campaigns' && segments[2] === 'leads') {
    return {
      navId: 'leads',
      campaignId: segments[1] || DEFAULT_CAMPAIGN_ID,
    }
  }

  // Route 2b: /campaigns/:campaignId/worker
  if (segments[0] === 'campaigns' && segments[2] === 'worker') {
    return {
      navId: 'worker',
      campaignId: segments[1] || DEFAULT_CAMPAIGN_ID,
    }
  }

  // Route 3: /campaigns/:campaignId/contacts -> Redirected to leads
  if (segments[0] === 'campaigns' && segments[2] === 'contacts') {
    return {
      navId: 'leads',
      campaignId: segments[1] || DEFAULT_CAMPAIGN_ID,
    }
  }

  // Route 4: /campaigns/:campaignId/outreach
  if (segments[0] === 'campaigns' && segments[2] === 'outreach') {
    return {
      navId: 'outreach',
      campaignId: segments[1] || DEFAULT_CAMPAIGN_ID,
    }
  }

  // Route 4b: /campaigns/:campaignId/inbox
  if (segments[0] === 'campaigns' && segments[2] === 'inbox') {
    return {
      navId: 'inbox',
      campaignId: segments[1] || DEFAULT_CAMPAIGN_ID,
    }
  }

  // Route 5: /campaigns/:campaignId/sales
  if (segments[0] === 'campaigns' && segments[2] === 'sales') {
    return {
      navId: 'dashboard',
      campaignId: segments[1] || DEFAULT_CAMPAIGN_ID,
    }
  }

  // Route 6: /campaigns/:campaignId
  if (segments[0] === 'campaigns' && segments[1]) {
    return {
      navId: 'campaign',
      campaignId: segments[1],
    }
  }

  // Default root / -> Executive Campaign Dashboard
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
  _campaignId: string = DEFAULT_CAMPAIGN_ID,
  extraId?: string
): string {
  switch (navId) {
    case 'dashboard':
      return `/sales`
    case 'campaign':
      return `/campaign`
    case 'leads':
      return `/leads`
    case 'worker':
      return extraId ? `/worker/${extraId}` : `/worker`
    case 'company':
      return `/companies/${extraId || 'comp-01'}`
    case 'contacts':
      return `/leads`
    case 'outreach':
      return `/outreach`
    case 'inbox':
      return `/inbox`
    case 'settings':
      return `/settings`
    default:
      return `/sales`
  }
}
