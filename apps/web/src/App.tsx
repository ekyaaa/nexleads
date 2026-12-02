import { useState, useEffect, useRef, useCallback } from 'react'
import { AppLayout } from './app/layout'
import {
  parseRouteFromLocation,
  getPathForNav,
  type CampaignStage,
  type NavId,
  type RouteMatch,
} from './app/router'
import { NexLeadsStoreProvider } from './features/store'
import { CampaignBuilderView } from './features/campaign'
import { DashboardView, SalesInboxView } from './features/sales'
import { ProductsView } from './features/products'
import { SettingsView } from './features/settings'

function AppContent() {
  const [route, setRoute] = useState<RouteMatch>(parseRouteFromLocation)
  const [isNavLoading, setIsNavLoading] = useState<boolean>(false)
  const loadingTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Canonicalize root or unknown paths cleanly to /dashboard
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname.replace(/^\/+/, '')
      const first = pathname.split('/')[0]
      const knownPaths = ['dashboard', 'products', 'campaign', 'inbox', 'settings']
      if (first && !knownPaths.includes(first)) {
        const canonicalPath = getPathForNav('dashboard')
        window.history.replaceState({ ...route, navId: 'dashboard' }, '', canonicalPath)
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
    (targetNavId: string, campaignStage?: CampaignStage) => {
      if (targetNavId === 'logout') {
        alert('Demo Session Active')
        return
      }

      const nextRoute: RouteMatch = {
        navId: targetNavId as NavId,
        campaignId: route.campaignId || 'cikarang-precision',
        campaignStage: targetNavId === 'campaign' ? campaignStage ?? 1 : undefined,
      }

      setRoute(nextRoute)

      if (typeof window !== 'undefined') {
        const newPath = getPathForNav(targetNavId, nextRoute.campaignStage)
        window.history.pushState({ ...nextRoute }, '', newPath)
      }

      triggerLoadingBar()
    },
    [route.campaignId, triggerLoadingBar]
  )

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
        return (
          <DashboardView
            onNavigate={(navId, stage) => navigateTo(navId, stage)}
          />
        )

      case 'products':
        return <ProductsView />

      case 'campaign':
        return (
          <CampaignBuilderView
            initialStage={route.campaignStage ?? 1}
            onNavigateToInbox={() => navigateTo('inbox')}
            onStageChange={(nextStage) => {
              if (typeof window !== 'undefined') {
                const newPath = getPathForNav('campaign', nextStage)
                window.history.replaceState(
                  { ...route, navId: 'campaign', campaignStage: nextStage },
                  '',
                  newPath
                )
              }
            }}
          />
        )

      case 'inbox':
        return <SalesInboxView />

      case 'settings':
        return <SettingsView />

      default:
        return (
          <DashboardView
            onNavigate={(navId, stage) => navigateTo(navId, stage)}
          />
        )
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
