import { useState, useEffect, useRef, useCallback } from 'react'
import { AppLayout } from './app/layout'
import {
  parseRouteFromLocation,
  getPathForNav,
  type NavId,
  type RouteMatch,
} from './app/router'
import { NexLeadsStoreProvider, useNexLeadsStore } from './features/store'
import { CampaignBuilderView } from './features/campaign'
import { LeadExplorerView, CampaignWorkerDetailView } from './features/discovery'
import { CompanyIntelligenceView } from './features/companies'
import { OutreachStudioView } from './features/outreach'
import { SalesDashboardView, SalesInboxView } from './features/sales'

function AppContent() {
  const [route, setRoute] = useState<RouteMatch>(parseRouteFromLocation)
  const [isNavLoading, setIsNavLoading] = useState<boolean>(false)
  const loadingTimerRef = useRef<NodeJS.Timeout | null>(null)
  const { state, switchActiveCampaign } = useNexLeadsStore()

  // Automatically sync active campaign from route URL if different
  useEffect(() => {
    if (route.campaignId && route.campaignId !== state.activeCampaignId) {
      switchActiveCampaign(route.campaignId)
    }
  }, [route.campaignId, state.activeCampaignId, switchActiveCampaign])

  // Replace browser URL when accessing deprecated contacts route or verbose campaign routes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname.replace(/^\/+/, '')
      const segments = pathname.split('/')
      if (segments[2] === 'contacts' || segments[0] === 'contacts') {
        const canonicalPath = getPathForNav('leads', route.campaignId)
        window.history.replaceState({ ...route, navId: 'leads' }, '', canonicalPath)
      } else if (segments[0] === 'campaigns' && segments[1] === 'cikarang-precision') {
        const canonicalPath = getPathForNav(route.navId, route.campaignId, route.companyId)
        window.history.replaceState({ ...route }, '', canonicalPath)
      }
    }
  }, [route])

  const triggerLoadingBar = useCallback(() => {
    setIsNavLoading(true)
    if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current)
    loadingTimerRef.current = setTimeout(() => {
      setIsNavLoading(false)
    }, 300)
  }, [])

  const navigateTo = useCallback(
    (targetNavId: string, shouldPushState = true, extraId?: string) => {
      if (targetNavId === 'logout') {
        alert('Demo Session Active')
        return
      }

      const nextRoute: RouteMatch = {
        navId: targetNavId as NavId,
        campaignId: targetNavId === 'worker' && extraId ? extraId : route.campaignId || 'cikarang-precision',
        companyId: extraId || (targetNavId === 'company' ? route.companyId || 'comp-01' : undefined),
      }

      setRoute(nextRoute)

      if (shouldPushState && typeof window !== 'undefined') {
        const newPath = getPathForNav(targetNavId, nextRoute.campaignId, extraId)
        window.history.pushState({ ...nextRoute }, '', newPath)
      }

      triggerLoadingBar()
    },
    [route, triggerLoadingBar]
  )

  // Handle browser popstate (Back and Forward buttons)
  useEffect(() => {
    const handlePopState = () => {
      const currentRoute = parseRouteFromLocation()
      setRoute(currentRoute)
      triggerLoadingBar()
    }

    window.addEventListener('popstate', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
      if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current)
    }
  }, [triggerLoadingBar])

  const renderContent = () => {
    switch (route.navId) {
      case 'dashboard':
        return <SalesDashboardView />

      case 'campaign':
        return (
          <CampaignBuilderView
            onNavigateToLeads={() => navigateTo('leads')}
          />
        )

      case 'leads':
        return (
          <LeadExplorerView
            onSelectCompany={(compId) => navigateTo('company', true, compId)}
            onNavigateToWorker={(campId) => navigateTo('worker', true, campId)}
          />
        )

      case 'worker':
        return (
          <CampaignWorkerDetailView
            campaignId={route.campaignId}
            onBackToLeads={() => navigateTo('leads')}
            onNavigateToCompany={(compId) => navigateTo('company', true, compId)}
          />
        )

      case 'company':
        return (
          <CompanyIntelligenceView
            companyId={route.companyId}
            onBackToExplorer={() => navigateTo('leads')}
            onNavigateToOutreach={(cntId) => navigateTo('outreach', true, cntId)}
          />
        )

      case 'contacts':
        return (
          <LeadExplorerView
            onSelectCompany={(compId) => navigateTo('company', true, compId)}
            onNavigateToWorker={(campId) => navigateTo('worker', true, campId)}
          />
        )

      case 'outreach':
        return (
          <OutreachStudioView
            campaignId={route.campaignId}
            initialContactId={route.companyId}
            onNavigateToInbox={() => navigateTo('inbox')}
          />
        )

      case 'inbox':
        return <SalesInboxView />

      case 'dashboard':
        return <SalesDashboardView />

      case 'settings':
        return (
          <CampaignBuilderView
            onNavigateToLeads={() => navigateTo('leads')}
          />
        )

      default:
        return <SalesDashboardView />
    }
  }

  return (
    <AppLayout
      activeNavId={route.navId}
      onSelectNav={(id) => navigateTo(id)}
      isNavLoading={isNavLoading}
    >
      {renderContent()}
    </AppLayout>
  )
}

export default function App() {
  return (
    <NexLeadsStoreProvider>
      <AppContent />
    </NexLeadsStoreProvider>
  )
}
