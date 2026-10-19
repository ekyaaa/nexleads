import React from 'react'
import { CurvedSidebar } from './CurvedSidebar'
import { AppHeader } from './AppHeader'
import { PageHeaderProvider } from './PageHeaderContext'

export interface AppLayoutProps {
  activeNavId: string
  onSelectNav: (id: string) => void
  isNavLoading?: boolean
  children: React.ReactNode
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  activeNavId,
  onSelectNav,
  isNavLoading = false,
  children,
}) => {
  return (
    <PageHeaderProvider>
      {/* Outer viewport: sidebar flush to the left (pl-0), sidebar & canvas share identical py-3.5 */}
      <div className="h-screen w-screen overflow-hidden bg-[#0A0B0E] flex flex-col lg:flex-row p-0 lg:py-3.5 lg:pr-4 lg:pl-0 antialiased selection:bg-[#009BAD]/20 selection:text-[#009BAD]">
        {/* 1. Left Curved Sidebar Rail (height matches canvas, sharing py-3.5) */}
        <CurvedSidebar activeNavId={activeNavId} onSelectNav={onSelectNav} />

        {/* 2. Main Floating White Canvas */}
        <div className="h-full flex-1 bg-white rounded-t-[24px] lg:rounded-[32px] border-0 shadow-2xl flex flex-col min-w-0 overflow-hidden relative">
          {/* Top Request Progress Line in Venturo Teal */}
          {isNavLoading && (
            <div className="absolute top-0 inset-x-0 h-[2.5px] z-50 overflow-hidden pointer-events-none">
              <div className="h-full w-full bg-gradient-to-r from-[#009BAD] via-[#48CAE4] to-[#A4D977] animate-loading-bar shadow-glow" />
            </div>
          )}

          {/* Global Dynamic Page Header Bar */}
          <AppHeader />

          {/* Scrollable Page Body: ONLY this element scrolls vertically */}
          <main className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-5 sm:px-7 sm:py-6 lg:px-9 lg:pb-8 w-full min-w-0 flex flex-col">
            <div key={activeNavId} className="w-full flex-1 flex flex-col min-h-full animate-page-enter">
              {children}
            </div>
          </main>
        </div>
      </div>
    </PageHeaderProvider>
  )
}
